import { useState, useEffect, useCallback } from 'react'
import { MapPin, RefreshCw, Truck, PackageCheck, Hand } from 'lucide-react'
import Button from '../../components/Button.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import {
  getPartnerProfile,
  getPartnerOrders,
  getAvailablePartnerOrders,
  claimPartnerOrder,
  updatePartnerAvailability,
  updatePartnerLocation,
  updatePartnerOrderStatus,
} from '../../services/api.js'
import { formatCurrency } from '../../utils/pricing.js'

const STATUS_BADGES = {
  pending: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-amber-50 text-amber-700',
  assigned: 'bg-amber-50 text-amber-700',
  out_for_delivery: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
}

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  assigned: 'Assigned',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function PartnerDashboard() {
  const { showToast } = useToast()
  const [partner, setPartner] = useState(null)
  const [assignedOrders, setAssignedOrders] = useState([])
  const [availableOrders, setAvailableOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [toggling, setToggling] = useState(false)
  const [locating, setLocating] = useState(false)

  const fetchPartnerData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)
      setError('')
      const [profileRes, ordersRes, availableRes] = await Promise.all([
        getPartnerProfile(),
        getPartnerOrders(),
        getAvailablePartnerOrders(),
      ])
      setPartner(profileRes.data)
      setAssignedOrders(ordersRes.data || [])
      setAvailableOrders(availableRes.data || [])
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Could not load partner dashboard.')
    } finally {
      if (showLoader) setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPartnerData(true)
  }, [fetchPartnerData])

  const toggleAvailability = async () => {
    if (!partner) return
    setToggling(true)
    try {
      const res = await updatePartnerAvailability({ isAvailable: !partner.isAvailable })
      setPartner((prev) => ({
        ...res.data,
        user: res.data?.user || prev?.user,
      }))
      showToast(
        res.data?.isAvailable ? 'You are now available for deliveries' : 'Marked as unavailable',
        'success'
      )
    } catch (err) {
      showToast(err?.message || 'Failed to update availability', 'error')
    } finally {
      setToggling(false)
    }
  }

  const updateLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported in this browser', 'error')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await updatePartnerLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
          showToast('Live location updated', 'success')
        } catch (err) {
          showToast(err?.message || 'Failed to update location', 'error')
        } finally {
          setLocating(false)
        }
      },
      (geoErr) => {
        showToast(geoErr?.message || 'Could not fetch current location', 'error')
        setLocating(false)
      }
    )
  }

  const handleClaim = async (orderId) => {
    setBusyId(orderId)
    try {
      await claimPartnerOrder(orderId)
      showToast('Order claimed and added to your assigned list', 'success')
      await fetchPartnerData(false)
    } catch (err) {
      showToast(err?.message || 'Could not claim order', 'error')
      await fetchPartnerData(false)
    } finally {
      setBusyId('')
    }
  }

  const updateStatus = async (orderId, status) => {
    setBusyId(orderId)
    try {
      await updatePartnerOrderStatus(orderId, { status })
      showToast(`Order marked as ${STATUS_LABELS[status] || status}`, 'success')
      await fetchPartnerData(false)
    } catch (err) {
      showToast(err?.message || 'Failed to update order status', 'error')
    } finally {
      setBusyId('')
    }
  }

  if (loading) {
    return (
      <div className="container-px mx-auto max-w-5xl py-12 text-sm text-ink-400">
        Loading partner dashboard...
      </div>
    )
  }

  if (error || !partner) {
    return (
      <div className="container-px mx-auto max-w-5xl py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || 'Error loading partner profile.'}
          <Button size="sm" variant="outline" className="ml-4" onClick={() => fetchPartnerData(true)}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  const partnerName = partner.user?.name || 'Partner'

  return (
    <div className="container-px mx-auto max-w-5xl space-y-8 py-10 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-900 font-display text-lg font-bold text-amber-500">
            {partnerName
              .split(' ')
              .filter(Boolean)
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <h1 className="font-display text-xl font-bold text-ink-900">
              Welcome, {partnerName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-400">
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  partner.isAvailable
                    ? 'bg-green-50 text-green-700'
                    : 'bg-ink-100 text-ink-500'
                }`}
              >
                {partner.isAvailable ? 'Available' : 'Unavailable'}
              </span>
              <span>· {partner.vehicleType || 'Bike'}</span>
              {partner.vehicleNumber && <span>· {partner.vehicleNumber}</span>}
              <span>· {partner.totalDeliveries ?? 0} deliveries</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={partner.isAvailable ? 'outline' : 'primary'}
            loading={toggling}
            onClick={toggleAvailability}
          >
            {partner.isAvailable ? 'Go unavailable' : 'Go available'}
          </Button>
          <Button
            size="sm"
            variant="dark"
            icon={MapPin}
            loading={locating}
            onClick={updateLocation}
          >
            Update location
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={RefreshCw}
            onClick={() => fetchPartnerData(false)}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Available unassigned confirmed orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
            <Hand size={18} className="text-amber-600" />
            Available Confirmed Orders ({availableOrders.length})
          </h2>
        </div>

        {availableOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-100 bg-white/60 p-6 text-center text-sm text-ink-400">
            No unassigned confirmed orders right now.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {availableOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/40 p-5"
              >
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-ink-700">
                      {order.orderId || order._id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGES[order.status] || 'bg-ink-100 text-ink-600'
                      }`}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </div>
                  <p className="font-medium text-ink-900">
                    {order.fuel?.name || order.fuelType || 'Fuel'} · {order.quantity}L ·{' '}
                    <span className="font-mono">{formatCurrency(order.totalAmount)}</span>
                  </p>
                  <p className="text-xs text-ink-600">
                    Customer: {order.user?.name || 'Customer'}
                    {order.user?.phone ? ` (${order.user.phone})` : ''}
                  </p>
                  <p className="text-xs text-ink-500">
                    {order.deliveryAddress?.fullAddress || 'Address unavailable'}
                  </p>
                </div>

                <Button
                  size="sm"
                  icon={Hand}
                  loading={busyId === order._id}
                  onClick={() => handleClaim(order._id)}
                >
                  Claim order
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Assigned orders */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink-900">
          <Truck size={18} className="text-amber-600" />
          Assigned Orders ({assignedOrders.length})
        </h2>

        {assignedOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-100 bg-white/60 p-6 text-center text-sm text-ink-400">
            No orders assigned to you yet. Claim an available order above or wait for admin assignment.
          </div>
        ) : (
          <div className="grid gap-4">
            {assignedOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink-700">
                      {order.orderId || order._id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        STATUS_BADGES[order.status] || 'bg-ink-100 text-ink-600'
                      }`}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                  </div>
                  <p className="font-medium text-ink-900">
                    {order.fuel?.name || order.fuelType || 'Fuel'} · {order.quantity}L ·{' '}
                    <span className="font-mono">{formatCurrency(order.totalAmount)}</span>
                  </p>
                  <p className="text-xs text-ink-600">
                    Customer: {order.user?.name || 'Customer'}
                    {order.user?.phone ? ` (${order.user.phone})` : ''}
                  </p>
                  <p className="text-xs text-ink-500">
                    {order.deliveryAddress?.fullAddress || 'Address unavailable'}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {order.status === 'assigned' && (
                    <Button
                      size="sm"
                      loading={busyId === order._id}
                      onClick={() => updateStatus(order._id, 'out_for_delivery')}
                    >
                      Start delivery
                    </Button>
                  )}
                  {order.status === 'out_for_delivery' && (
                    <Button
                      size="sm"
                      variant="dark"
                      icon={PackageCheck}
                      loading={busyId === order._id}
                      onClick={() => updateStatus(order._id, 'delivered')}
                    >
                      Mark delivered
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
