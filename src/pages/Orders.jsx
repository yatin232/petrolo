import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { PackageOpen, ArrowRight, XCircle } from 'lucide-react'
import OrderCard from '../components/OrderCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const CANCELLABLE_KEYS = ['pending', 'confirmed', 'assigned']

export default function Orders() {
  const { user } = useAuth()
  const { orders, cancelOrder } = useOrders()
  const { showToast } = useToast()
  const [cancellingId, setCancellingId] = useState('')

  if (user?.role === 'admin' || user?.role === 'partner') {
    return <Navigate to="/access" replace />
  }

  const active = orders.filter(
    (o) => o.statusKey !== 'delivered' && o.statusKey !== 'cancelled' && o.status !== 'Delivered' && o.status !== 'Cancelled'
  )
  const completed = orders.filter(
    (o) => o.statusKey === 'delivered' || o.status === 'Delivered'
  )
  const cancelled = orders.filter(
    (o) => o.statusKey === 'cancelled' || o.status === 'Cancelled'
  )

  const handleCancel = async (order) => {
    setCancellingId(order._id || order.id)
    try {
      await cancelOrder(order._id || order.id)
      showToast(`Order ${order.id} cancelled`, 'info')
    } catch (error) {
      showToast(error?.message || 'Could not cancel order', 'error')
    } finally {
      setCancellingId('')
    }
  }

  if (orders.length === 0) {
    return (
      <div className="container-px mx-auto max-w-2xl py-16">
        <EmptyState
          icon={PackageOpen}
          title="No orders yet"
          description="Once you place an order, it'll show up here so you can track it anytime."
          action={
            <Link to="/order">
              <Button icon={ArrowRight} iconPosition="right">
                Order fuel
              </Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-px mx-auto max-w-3xl py-10 sm:py-14">
      <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Your orders</h1>
      <p className="mt-1.5 text-sm text-ink-400">Track active deliveries and review past orders.</p>

      {active.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
            Active ({active.length})
          </h2>
          <div className="space-y-3">
            {active.map((o) => {
              const canCancel = CANCELLABLE_KEYS.includes(o.statusKey)
              const busy = cancellingId === (o._id || o.id)
              return (
                <div key={o.id} className="space-y-2">
                  <OrderCard order={o} />
                  {canCancel && (
                    <div className="flex justify-end pr-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCancel(o)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <XCircle size={13} />
                        {busy ? 'Cancelling...' : 'Cancel order'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
            Previous ({completed.length})
          </h2>
          <div className="space-y-3">
            {completed.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </div>
        </div>
      )}

      {cancelled.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
            Cancelled ({cancelled.length})
          </h2>
          <div className="space-y-3">
            {cancelled.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
