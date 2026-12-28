import { useEffect, useState } from 'react'
import { useParams, Navigate, Link } from 'react-router-dom'
import { Truck, Home, Clock, RefreshCw, XCircle } from 'lucide-react'
import StatusTimeline from '../components/StatusTimeline.jsx'
import DeliveryPartnerCard from '../components/DeliveryPartnerCard.jsx'
import Button from '../components/Button.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { getTracking } from '../services/api.js'

const STATUS_INDEX_MAP = {
  pending: 0,
  confirmed: 1,
  assigned: 2,
  out_for_delivery: 3,
  delivered: 4,
  cancelled: 5,
}

export default function Tracking() {
  const { orderId } = useParams()
  const { user } = useAuth()
  const { getOrder, fetchOrder, orders, loading: ordersLoading } = useOrders()
  const { showToast } = useToast()
  const [tracking, setTracking] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetchingOrder, setFetchingOrder] = useState(false)
  const [fetchFailed, setFetchFailed] = useState(false)

  const order = getOrder(orderId)

  useEffect(() => {
    setTracking(null)
    setFetchFailed(false)
  }, [orderId])

  useEffect(() => {
    if (!orderId || order) return

    let active = true
    setFetchingOrder(true)
    fetchOrder(orderId)
      .catch(() => {
        if (active) setFetchFailed(true)
      })
      .finally(() => {
        if (active) setFetchingOrder(false)
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, order])

  const statusKey = tracking?.status || order?.statusKey || 'pending'

  useEffect(() => {
    if (!orderId) return
    if (statusKey === 'delivered' || statusKey === 'cancelled') return

    let active = true
    const poll = async () => {
      if (document.hidden) return
      try {
        const response = await getTracking(orderId)
        if (active) setTracking(response?.data || response)
      } catch (error) {
        console.error('Tracking fetch failed:', error)
      }
    }

    poll()
    const interval = setInterval(poll, 10000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [orderId, statusKey])

  useEffect(() => {
    if (statusKey === 'delivered') {
      showToast('Your fuel has been delivered!', 'success')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusKey])

  if (user?.role === 'admin' || user?.role === 'partner') {
    return <Navigate to="/access" replace />
  }

  if (!orderId) {
    if (ordersLoading) return <LoadingScreen message="Loading your orders..." />
    if (orders.length > 0) return <Navigate to={`/tracking/${orders[0].id}`} replace />
    return <Navigate to="/order" replace />
  }

  if (!order) {
    if (fetchingOrder || (ordersLoading && !fetchFailed)) {
      return <LoadingScreen message="Fetching order tracking..." />
    }
    if (orders.length > 0) return <Navigate to={`/tracking/${orders[0].id}`} replace />
    return <Navigate to="/order" replace />
  }

  const statusIndex = STATUS_INDEX_MAP[statusKey] ?? 0
  const delivered = statusKey === 'delivered'
  const cancelled = statusKey === 'cancelled'
  const activePartner = tracking?.deliveryPartner || order.deliveryPartner || order.partner || null
  const partnerName = activePartner?.user?.name || activePartner?.name || 'Partner'
  const markerPos = cancelled ? 12 : 12 + Math.min(statusIndex, 4) * 19
  const etaValue = tracking?.estimatedDeliveryTime || order.eta
  const formattedEta = etaValue
    ? new Date(etaValue).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : 'Soon'

  const handleRefresh = async () => {
    setLoading(true)
    try {
      const response = await getTracking(orderId)
      setTracking(response?.data || response)
    } catch (error) {
      showToast(error?.message || 'Could not refresh tracking status', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-px mx-auto max-w-5xl py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Track your order</h1>
          <p className="mt-1 font-mono text-sm text-ink-400">{order.id}</p>
        </div>
        {!delivered && !cancelled && (
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 rounded-lg border border-ink-100 px-3 py-2 text-xs font-medium text-ink-500 transition hover:border-amber-500 hover:text-amber-600"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh status
          </button>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Map-style placeholder */}
          <div className="relative h-64 overflow-hidden rounded-2xl border border-ink-100 bg-ink-100 sm:h-80">
            <svg className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#5B6472" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Route line */}
            <div className="absolute left-[8%] right-[8%] top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/70" />

            {/* Delivery vehicle marker */}
            {!cancelled && (
              <div
                className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-all duration-1000 ease-out"
                style={{ left: `${Math.min(markerPos, 88)}%` }}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-ink-900 shadow-glow">
                  <Truck size={18} />
                </span>
                <span className="mt-1 rounded-md bg-ink-900 px-2 py-0.5 text-[10px] font-medium text-white">
                  {activePartner ? partnerName.split(' ')[0] : 'Dispatch'}
                </span>
              </div>
            )}

            {/* Customer location marker */}
            <div className="absolute right-[8%] top-1/2 flex -translate-y-1/2 flex-col items-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-900 text-white">
                <Home size={16} />
              </span>
              <span className="mt-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-medium text-ink-700">
                You
              </span>
            </div>

            <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-1.5 text-[11px] text-ink-500 backdrop-blur">
              Map view is illustrative (demo) — not live GPS
            </div>
          </div>

          {cancelled ? (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <XCircle size={16} />
              This order has been cancelled.
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <Clock size={16} />
              {delivered ? 'Delivered' : `Estimated arrival by ${formattedEta}`}
            </div>
          )}

          <DeliveryPartnerCard partner={activePartner} />

          <div className="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 className="font-display text-base font-semibold text-ink-900">Order details</h2>
            <p className="mt-2 text-sm text-ink-500">
              {order.fuelName} · {order.litres} litres
            </p>
            <p className="mt-1 text-sm text-ink-500">{order.address}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="mb-5 font-display text-base font-semibold text-ink-900">Order status</h2>
          {cancelled ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Order cancelled — delivery will not proceed.
            </div>
          ) : (
            <StatusTimeline statusIndex={statusIndex} />
          )}
          {(delivered || cancelled) && (
            <Link to="/orders" className="mt-4 block">
              <Button fullWidth variant="dark">
                View all orders
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
