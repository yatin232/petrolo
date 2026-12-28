import { useEffect, useState } from 'react'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { MapPin, CreditCard, LogOut, Package, User as UserIcon, Plus, Pencil, Trash2, Banknote, Smartphone, Check, ShieldCheck, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useAddress } from '../context/AddressContext.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Button from '../components/Button.jsx'
import OrderCard from '../components/OrderCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import UpiPaymentModal from '../components/UpiPaymentModal.jsx'
import { getAddresses, createAddress, updateAddress, deleteAddress, updateProfile } from '../services/api.js'

export default function Profile() {
  const { user, logout, updateUser, isAuthenticated } = useAuth()
  const { refreshAddresses } = useAddress()
  const { orders } = useOrders()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [editingProfile, setEditingProfile] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileDraft, setProfileDraft] = useState({
    name: user?.name || '',
    phone: user?.mobile || user?.phone || '',
  })

  const [addresses, setAddresses] = useState([])
  const [loadingAddresses, setLoadingAddresses] = useState(false)
  const [addressForm, setAddressForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [preferredPayment, setPreferredPayment] = useState(() => {
    const saved = localStorage.getItem('petrolo_preferred_payment')
    return saved === 'upi' ? 'upi' : 'cash_on_delivery'
  })
  const [savedUpiId, setSavedUpiId] = useState(
    () => localStorage.getItem('petrolo_saved_upi_id') || ''
  )
  const [upiModalOpen, setUpiModalOpen] = useState(false)
  const [draftAddress, setDraftAddress] = useState({
    label: '',
    fullAddress: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  })

  const fetchAddresses = async () => {
    if (!isAuthenticated || user?.role === 'admin' || user?.role === 'partner') return
    setLoadingAddresses(true)
    try {
      const response = await getAddresses()
      setAddresses(response.data || [])
    } catch (error) {
      console.error(error)
      if (error.status === 401) {
        logout()
        navigate('/login')
      }
    } finally {
      setLoadingAddresses(false)
    }
  }

  useEffect(() => {
    fetchAddresses()
  }, [isAuthenticated])

  if (!isAuthenticated) return <Navigate to="/login" replace />
  const isStaff = user?.role === 'admin' || user?.role === 'partner'

  const handleLogout = () => {
    logout()
    showToast('Logged out', 'info')
    navigate('/')
  }

  const openCreate = () => {
    setEditingAddress(null)
    setAddressForm(true)
    setDraftAddress({
      label: '',
      fullAddress: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    })
  }

  const openEdit = (address) => {
    setEditingAddress(address)
    setAddressForm(true)
    setDraftAddress({
      label: address.label || '',
      fullAddress: address.fullAddress || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || '',
      isDefault: Boolean(address.isDefault),
    })
  }

  const saveAddress = async () => {
    if (!draftAddress.label.trim() || !draftAddress.fullAddress.trim()) {
      showToast('Address label and full address are required', 'error')
      return
    }

    try {
      if (editingAddress) {
        const response = await updateAddress(editingAddress._id, draftAddress)
        const updated = response.data
        setAddresses((prev) => prev.map((a) => (a._id === updated._id ? updated : a)))
        showToast('Address updated', 'success')
      } else {
        const response = await createAddress(draftAddress)
        const created = response.data
        setAddresses((prev) => [created, ...prev])
        showToast('Address added', 'success')
      }
      await refreshAddresses()
      setAddressForm(false)
    } catch (error) {
      console.error(error)
      showToast(error.message || 'Could not save address', 'error')
    }
  }

  const removeAddress = async (addressId) => {
    try {
      await deleteAddress(addressId)
      setAddresses((prev) => prev.filter((a) => a._id !== addressId))
      await refreshAddresses()
      showToast('Address deleted', 'success')
    } catch (error) {
      console.error(error)
      showToast(error.message || 'Could not delete address', 'error')
    }
  }

  const handleSaveProfile = async () => {
    const cleanName = profileDraft.name.trim()
    if (!cleanName) {
      showToast('Name is required', 'error')
      return
    }
    setSavingProfile(true)
    try {
      const payload = { name: cleanName }
      if (profileDraft.phone.trim()) {
        payload.phone = profileDraft.phone.trim()
      }
      const res = await updateProfile(payload)
      if (res?.data) {
        updateUser(res.data)
      }
      setEditingProfile(false)
      showToast('Profile updated', 'success')
    } catch (error) {
      showToast(error?.message || 'Could not update profile', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <div className="container-px mx-auto max-w-3xl py-10 sm:py-14">
      <div className="rounded-2xl border border-ink-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-900 font-display text-xl font-bold text-white">
              {user?.name?.[0]?.toUpperCase() || <UserIcon size={22} />}
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-ink-900">{user?.name}</p>
              <p className="text-sm text-ink-400">{user?.email}</p>
              {(user?.mobile || user?.phone) && (
                <p className="text-xs text-ink-400">{user?.mobile || user?.phone}</p>
              )}
            </div>
          </div>
          {!editingProfile && (
            <button
              type="button"
              onClick={() => {
                setProfileDraft({
                  name: user?.name || '',
                  phone: user?.mobile || user?.phone || '',
                })
                setEditingProfile(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink-100 px-3 py-1.5 text-xs font-medium text-ink-600 transition hover:border-amber-500 hover:text-amber-600"
            >
              <Pencil size={13} />
              Edit profile
            </button>
          )}
        </div>

        {editingProfile && (
          <div className="mt-4 grid gap-3 border-t border-ink-100 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-400">
                Full name
              </label>
              <input
                value={profileDraft.name}
                onChange={(e) => setProfileDraft((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-ink-100 px-3 py-2 text-sm outline-none focus:border-amber-500"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-400">
                Mobile number
              </label>
              <input
                value={profileDraft.phone}
                onChange={(e) => setProfileDraft((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-xl border border-ink-100 px-3 py-2 text-sm outline-none focus:border-amber-500"
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button size="sm" loading={savingProfile} onClick={handleSaveProfile}>
                Save profile
              </Button>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="text-sm font-medium text-ink-500 hover:text-ink-900"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {isStaff ? (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-ink-900">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-ink-900">
                  {user?.role === 'admin' ? 'Admin Access Page' : 'Partner Access Page'}
                </h2>
                <p className="mt-0.5 text-sm text-amber-800">
                  {user?.role === 'admin'
                    ? 'Open your Access Page for Overview, Orders, Delivery Partners, and Customers.'
                    : 'Open your Access Page for Available Orders, Assigned Orders, and Location updates.'}
                </p>
              </div>
            </div>
            <Link to="/access">
              <Button icon={ArrowRight} iconPosition="right">
                Open Access Page
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
      <Section title="Saved addresses" icon={MapPin} action="Add address" onAction={openCreate}>
        <div className="space-y-2.5">
          {loadingAddresses ? (
            <p className="text-sm text-ink-400">Loading addresses…</p>
          ) : addresses.length === 0 ? (
            <p className="text-sm text-ink-400">No saved addresses yet.</p>
          ) : (
            addresses.map((a) => (
              <div key={a._id || a.id} className="flex items-start gap-3 rounded-xl border border-ink-100 p-3.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-amber-600" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-ink-900">{a.label}</p>
                    <span className="flex items-center gap-2">
                      <button onClick={() => openEdit(a)} className="text-amber-600 hover:text-amber-700" aria-label="Edit address">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => removeAddress(a._id)} className="text-red-500 hover:text-red-700" aria-label="Delete address">
                        <Trash2 size={14} />
                      </button>
                    </span>
                  </div>
                  <p className="text-sm text-ink-400">{a.fullAddress}{a.city ? `, ${a.city}` : ''}{a.state ? `, ${a.state}` : ''}{a.pincode ? `, ${a.pincode}` : ''}</p>
                  {a.isDefault && <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Default</span>}
                </div>
              </div>
            ))
          )}
        </div>

        {addressForm && (
          <div className="mt-4 rounded-xl border border-ink-100 bg-ink-50 p-4">
            <div className="grid gap-3">
              <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">Address label</label>
              <input value={draftAddress.label} onChange={(e) => setDraftAddress({ ...draftAddress, label: e.target.value })} className="rounded-xl border border-ink-100 px-3 py-2" placeholder="Home" />
              <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">Full address</label>
              <textarea value={draftAddress.fullAddress} onChange={(e) => setDraftAddress({ ...draftAddress, fullAddress: e.target.value })} rows={3} className="rounded-xl border border-ink-100 px-3 py-2" placeholder="House / street / area" />
              <div className="grid gap-3 sm:grid-cols-3">
                <input value={draftAddress.city} onChange={(e) => setDraftAddress({ ...draftAddress, city: e.target.value })} className="rounded-xl border border-ink-100 px-3 py-2" placeholder="City" />
                <input value={draftAddress.state} onChange={(e) => setDraftAddress({ ...draftAddress, state: e.target.value })} className="rounded-xl border border-ink-100 px-3 py-2" placeholder="State" />
                <input value={draftAddress.pincode} onChange={(e) => setDraftAddress({ ...draftAddress, pincode: e.target.value })} className="rounded-xl border border-ink-100 px-3 py-2" placeholder="PIN code" />
              </div>
              <label className="flex items-center gap-2 text-sm text-ink-600">
                <input type="checkbox" checked={draftAddress.isDefault} onChange={(e) => setDraftAddress({ ...draftAddress, isDefault: e.target.checked })} />
                Set as default
              </label>
              <div className="flex gap-3">
                <Button onClick={saveAddress}>{editingAddress ? 'Save changes' : 'Add address'}</Button>
                <button onClick={() => setAddressForm(false)} className="text-sm font-medium text-ink-500">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </Section>

      <Section
        title="Payment methods"
        icon={CreditCard}
        action={savedUpiId ? 'Edit UPI' : 'Set up UPI'}
        onAction={() => setUpiModalOpen(true)}
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setPreferredPayment('cash_on_delivery')
              localStorage.setItem('petrolo_preferred_payment', 'cash_on_delivery')
              showToast('Default payment set to Cash on Delivery', 'success')
            }}
            className={`relative flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
              preferredPayment === 'cash_on_delivery'
                ? 'border-amber-500 bg-amber-50'
                : 'border-ink-100 bg-white hover:border-ink-900/20'
            }`}
          >
            <Banknote size={18} className="shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-medium text-ink-900">Cash on Delivery</p>
              <p className="text-xs text-ink-400">
                {preferredPayment === 'cash_on_delivery' ? 'Default method' : 'Tap to set default'}
              </p>
            </div>
            {preferredPayment === 'cash_on_delivery' && (
              <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!savedUpiId) {
                setUpiModalOpen(true)
                return
              }
              setPreferredPayment('upi')
              localStorage.setItem('petrolo_preferred_payment', 'upi')
              showToast('Default payment set to UPI', 'success')
            }}
            className={`relative flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
              preferredPayment === 'upi'
                ? 'border-amber-500 bg-amber-50'
                : 'border-ink-100 bg-white hover:border-ink-900/20'
            }`}
          >
            <Smartphone size={18} className="shrink-0 text-ink-900" />
            <div>
              <p className="text-sm font-medium text-ink-900">UPI Payment (Demo)</p>
              <p className="text-xs text-ink-400">
                {savedUpiId
                  ? `${savedUpiId}${preferredPayment === 'upi' ? ' · Default' : ''}`
                  : 'Tap to add your UPI ID'}
              </p>
            </div>
            {preferredPayment === 'upi' && (
              <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </button>
        </div>
      </Section>

      <UpiPaymentModal
        open={upiModalOpen}
        onClose={() => setUpiModalOpen(false)}
        initialUpiId={savedUpiId}
        mode="save"
        onConfirm={async (upiId) => {
          localStorage.setItem('petrolo_saved_upi_id', upiId)
          localStorage.setItem('petrolo_preferred_payment', 'upi')
          setSavedUpiId(upiId)
          setPreferredPayment('upi')
          setUpiModalOpen(false)
          showToast('UPI saved as default payment method', 'success')
        }}
      />

      <Section title="Order history" icon={Package}>
        {orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="Your past orders will appear here."
          />
        ) : (
          <div className="space-y-2.5">
            {orders.slice(0, 3).map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
            {orders.length > 3 && (
              <button onClick={() => navigate('/orders')} className="block pt-1 text-center text-sm font-medium text-amber-600 hover:text-amber-700">
                View all {orders.length} orders
              </button>
            )}
          </div>
        )}
      </Section>
        </>
      )}

      <Button variant="danger" icon={LogOut} className="mt-8" onClick={handleLogout}>
        Log out
      </Button>
    </div>
  )
}

function Section({ title, icon: Icon, action, onAction, children }) {
  return (
    <div className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink-900">
          <Icon size={17} className="text-amber-600" />
          {title}
        </h2>
        {action && (
          <button onClick={onAction} className="flex items-center gap-1 text-xs font-medium text-amber-600 hover:text-amber-700">
            <Plus size={13} />
            {action}
          </button>
        )}
      </div>
      {children}
    </div>
  )
}