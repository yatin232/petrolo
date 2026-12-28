import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { MapPin, Phone, ArrowRight, Banknote, Smartphone, Check } from 'lucide-react'
import FuelCard from '../components/FuelCard.jsx'
import QuantitySelector from '../components/QuantitySelector.jsx'
import OrderSummary from '../components/OrderSummary.jsx'
import Button from '../components/Button.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import LocationSelector from '../components/LocationSelector.jsx'
import UpiPaymentModal from '../components/UpiPaymentModal.jsx'
import { getFuels, createPayment } from '../services/api.js'
import { useOrders } from '../context/OrderContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatAddress, useAddress } from '../context/AddressContext.jsx'

export default function Order() {
  const routerLocation = useLocation()
  const navigate = useNavigate()
  const { createOrder } = useOrders()
  const { showToast } = useToast()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { addresses, currentAddress, saveAddress } = useAddress()

  const [fuelTypes, setFuelTypes] = useState([])
  const [fuelId, setFuelId] = useState(routerLocation.state?.fuelId || '')
  const [litres, setLitres] = useState(routerLocation.state?.litres || 10)
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [phone, setPhone] = useState(user?.mobile || user?.phone || '')
  const [locationOpen, setLocationOpen] = useState(false)
  const [deliverTo, setDeliverTo] = useState('Select location')
  const [paymentMethod, setPaymentMethod] = useState(() => {
    const saved = localStorage.getItem('petrolo_preferred_payment')
    return saved === 'upi' ? 'upi' : 'cash_on_delivery'
  })
  const [upiModalOpen, setUpiModalOpen] = useState(false)
  const [savedUpiId, setSavedUpiId] = useState(
    () => localStorage.getItem('petrolo_saved_upi_id') || ''
  )
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user?.mobile || user?.phone) {
      setPhone((prev) => prev || user.mobile || user.phone || '')
    }
  }, [user?.mobile, user?.phone])

  useEffect(() => {
    if (currentAddress) {
      setDeliverTo(formatAddress(currentAddress))
      const currentId = currentAddress._id || currentAddress.id
      if (currentId && !String(currentId).startsWith('temp-')) {
        setSelectedAddressId((prev) => prev || currentId)
      }
    }
  }, [currentAddress])

  useEffect(() => {
    if (!selectedAddressId && addresses.length > 0) {
      const preferred = addresses.find((a) => a.isDefault) || addresses[0]
      setSelectedAddressId(preferred._id || preferred.id)
    }
  }, [addresses, selectedAddressId])

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getFuels()
        const fuels = response?.data || response || []
        const normalized = (fuels || []).map((fuel) => ({
          id: fuel._id || fuel.type,
          name: fuel.name,
          description: `${fuel.name} delivery`,
          pricePerLitre: Number(fuel.pricePerLiter || 0),
          color: fuel.type === 'diesel' ? '#3A4150' : '#FF8A1E',
          minLitres: 5,
          maxLitres: fuel.type === 'diesel' ? 100 : 50,
          type: fuel.type,
        }))
        setFuelTypes(normalized)
        if (!fuelId && normalized.length > 0) {
          const initial = normalized[0]
          setFuelId(initial.id)
          setLitres((prev) => Math.max(initial.minLitres, Math.min(initial.maxLitres, prev)))
        }
      } catch (error) {
        console.error('Fuel load failed:', error)
        showToast('Could not load fuel options', 'error')
      }
    }

    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (authLoading) return <LoadingScreen message="Checking session..." />
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: '/order' }} replace />
  }
  if (user?.role === 'admin' || user?.role === 'partner') {
    return <Navigate to="/access" replace />
  }

  const handleSelectFuel = (nextId) => {
    setFuelId(nextId)
    const nextFuel = fuelTypes.find((f) => f.id === nextId)
    if (nextFuel) {
      setLitres((prev) => Math.max(nextFuel.minLitres, Math.min(nextFuel.maxLitres, prev)))
    }
  }

  const fuel = fuelTypes.find((f) => f.id === fuelId) || fuelTypes[0] || {}
  const fuelCost = Number(fuel.pricePerLitre || 0) * litres
  const deliveryFee = 20
  const total = fuelCost + deliveryFee

  const validate = () => {
    const errs = {}
    if (!fuelId) errs.fuel = 'Select a fuel type'
    if (!selectedAddressId) errs.address = 'Select or pin a delivery address'
    const digits = phone.replace(/\D/g, '')
    const normalizedDigits = digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits
    if (!/^[6-9]\d{9}$/.test(normalizedDigits)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleConfirm = async () => {
    if (!validate()) return
    if (paymentMethod === 'upi') {
      setUpiModalOpen(true)
      return
    }
    setSubmitting(true)
    try {
      const order = await createOrder({
        fuelId,
        quantity: litres,
        addressId: selectedAddressId,
        paymentMethod: 'cash_on_delivery',
      })
      showToast(`Order ${order.id} confirmed!`, 'success')
      navigate(`/confirmation/${order.id}`)
    } catch (error) {
      console.error(error)
      showToast(error.message || 'Could not create order', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpiConfirm = async (upiId) => {
    setSubmitting(true)
    try {
      const order = await createOrder({
        fuelId,
        quantity: litres,
        addressId: selectedAddressId,
        paymentMethod: 'upi',
      })
      await createPayment({
        orderId: order._id || order.id,
        method: 'upi',
        upiId,
      })
      localStorage.setItem('petrolo_saved_upi_id', upiId)
      setSavedUpiId(upiId)
      setUpiModalOpen(false)
      showToast(`UPI payment successful! Order ${order.id} confirmed.`, 'success')
      navigate(`/confirmation/${order.id}`)
    } catch (error) {
      console.error(error)
      showToast(error.message || 'Could not complete UPI payment', 'error')
      throw error
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-px mx-auto max-w-4xl py-10 sm:py-14">
      <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Order fuel</h1>
      <p className="mt-1.5 text-sm text-ink-400">
        Choose your fuel, confirm delivery details, and we&apos;ll take it from there.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Delivery location */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Delivery location</h2>
            <p className="mt-1 text-xs text-ink-400">
              Pin your delivery spot on the map to save &amp; select it automatically.
            </p>
            <button
              type="button"
              onClick={() => setLocationOpen(true)}
              className="mt-3 flex w-full items-center gap-2.5 rounded-xl border border-ink-100 px-3.5 py-3 text-left text-sm text-ink-600 transition hover:border-amber-500"
            >
              <MapPin size={16} className="shrink-0 text-amber-600" />
              <span className="truncate">{deliverTo}</span>
            </button>
          </section>

          {/* Fuel selection */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Select fuel</h2>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              {fuelTypes.map((f) => (
                <FuelCard key={f.id} fuel={f} selected={fuelId === f.id} onSelect={handleSelectFuel} />
              ))}
            </div>
            {errors.fuel && <p className="mt-2 text-xs text-red-500">{errors.fuel}</p>}
          </section>

          {/* Quantity */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Quantity</h2>
            <p className="mt-1 text-xs text-ink-400">
              {fuel.minLitres || 5}–{fuel.maxLitres || 50} litres per order
            </p>
            <div className="mt-4">
              <QuantitySelector
                value={litres}
                min={fuel.minLitres || 5}
                max={fuel.maxLitres || 50}
                onChange={setLitres}
              />
            </div>
          </section>

          {/* Address + phone */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Contact &amp; address</h2>
            <div className="mt-3 space-y-4">
              <div>
                <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Delivery address
                </label>
                <select
                  id="address"
                  value={selectedAddressId}
                  onChange={(e) => {
                    const nextId = e.target.value
                    setSelectedAddressId(nextId)
                    const chosen = addresses.find((a) => (a._id || a.id) === nextId)
                    if (chosen) setDeliverTo(formatAddress(chosen))
                    if (errors.address) setErrors((prev) => ({ ...prev, address: '' }))
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 ${
                    errors.address ? 'border-red-400' : 'border-ink-100'
                  }`}
                >
                  <option value="">Choose a saved address</option>
                  {addresses.map((address) => {
                    const id = address._id || address.id
                    return (
                      <option key={id} value={id}>
                        {address.label ? `${address.label} — ` : ''}
                        {address.fullAddress}
                      </option>
                    )
                  })}
                </select>
                {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-ink-700">
                  Phone number
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value)
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }))
                    }}
                    placeholder="98765 43210"
                    className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-sm outline-none transition focus:border-amber-500 ${
                      errors.phone ? 'border-red-400' : 'border-ink-100'
                    }`}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>
            </div>
          </section>

          {/* Payment method */}
          <section className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Payment method</h2>
            <p className="mt-1 text-xs text-ink-400">
              Cash on Delivery is selected by default, or pay instantly with UPI (demo).
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('cash_on_delivery')}
                className={`relative flex items-start gap-3 rounded-xl border-2 p-3.5 pr-9 text-left transition ${
                  paymentMethod === 'cash_on_delivery'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-ink-100 bg-white hover:border-ink-900/20'
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700">
                  <Banknote size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">Cash on Delivery</p>
                  <p className="text-xs text-ink-400">Default · Pay on arrival</p>
                </div>
                {paymentMethod === 'cash_on_delivery' && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`relative flex items-start gap-3 rounded-xl border-2 p-3.5 pr-9 text-left transition ${
                  paymentMethod === 'upi'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-ink-100 bg-white hover:border-ink-900/20'
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-900 text-amber-400">
                  <Smartphone size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">UPI Payment</p>
                  <p className="text-xs text-ink-400">
                    {savedUpiId ? `${savedUpiId} · Demo` : 'UPI ID or QR window (demo)'}
                  </p>
                </div>
                {paymentMethod === 'upi' && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* Sticky summary */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <OrderSummary
            fuel={fuel}
            litres={litres}
            fuelCost={fuelCost}
            deliveryFee={deliveryFee}
            total={total}
          />
          <Button
            fullWidth
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            loading={submitting}
            onClick={handleConfirm}
          >
            {paymentMethod === 'upi' ? 'Proceed to UPI' : 'Confirm order'}
          </Button>
        </div>
      </div>

      <LocationSelector
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        onSelect={async (loc) => {
          try {
            const saved = await saveAddress(loc)
            if (saved) {
              setDeliverTo(formatAddress(saved))
              const savedId = saved._id || saved.id
              if (savedId && !String(savedId).startsWith('temp-')) {
                setSelectedAddressId(savedId)
                setErrors((prev) => ({ ...prev, address: '' }))
              }
              showToast('Delivery location saved & selected', 'success')
            }
            return saved
          } catch (error) {
            showToast(error.message || 'Could not save location', 'error')
            throw error
          }
        }}
      />

      <UpiPaymentModal
        open={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        amount={total}
        initialUpiId={savedUpiId}
        mode="pay"
        onConfirm={handleUpiConfirm}
      />
    </div>
  )
}
