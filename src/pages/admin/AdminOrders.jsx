import { useState, useEffect, useCallback } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  getAdminOrders,
  getAdminPartners,
  assignPartner,
  updateAdminOrderStatus,
} from '../../services/api.js'
import { formatCurrency } from '../../utils/pricing.js'
import { useToast } from '../../context/ToastContext.jsx'
import Button from '../../components/Button.jsx'

const STATUS_STYLES = {
  pending: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-amber-50 text-amber-700',
  assigned: 'bg-amber-100 text-amber-800',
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

const NEXT_STATUSES = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['cancelled'],
  assigned: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function AdminOrders() {
  const { showToast } = useToast()
  const [orders, setOrders] = useState([])
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  const loadData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)
      setError('')
      const [ordersRes, partnersRes] = await Promise.all([
        getAdminOrders(),
        getAdminPartners(),
      ])
      setOrders(ordersRes.data || [])
      setPartners(partnersRes.data || [])
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Failed to load orders.')
    } finally {
      if (showLoader) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData(true)
  }, [loadData])

  const handleAssignPartner = async (orderId, partnerId) => {
    if (!partnerId) return
    setBusyId(orderId)
    try {
      const res = await assignPartner(orderId, { partnerId })
      const updated = res.data
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)))
      showToast('Partner assigned', 'success')
      const partnersRes = await getAdminPartners()
      setPartners(partnersRes.data || [])
    } catch (err) {
      showToast(err?.message || 'Failed to assign partner', 'error')
    } finally {
      setBusyId('')
    }
  }

  const handleStatusChange = async (orderId, nextStatus) => {
    if (!nextStatus) return
    setBusyId(orderId)
    try {
      const res = await updateAdminOrderStatus(orderId, { status: nextStatus })
      const updated = res.data
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)))
      showToast(`Order marked ${STATUS_LABELS[nextStatus] || nextStatus}`, 'success')
      if (nextStatus === 'delivered' || nextStatus === 'cancelled') {
        const partnersRes = await getAdminPartners()
        setPartners(partnersRes.data || [])
      }
    } catch (err) {
      showToast(err?.message || 'Failed to update status', 'error')
    } finally {
      setBusyId('')
    }
  }

  if (loading) return <div className="text-sm text-ink-400">Loading orders...</div>

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
        <Button size="sm" variant="outline" className="ml-3" onClick={() => loadData(true)}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Orders</h1>
          <p className="mt-0.5 text-xs text-ink-400">
            Confirm orders, assign delivery partners, and update delivery status.
          </p>
        </div>
        <Button size="sm" variant="outline" icon={RefreshCw} onClick={() => loadData(false)}>
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
              <th className="px-5 py-3.5 font-medium">Order ID</th>
              <th className="px-5 py-3.5 font-medium">Customer</th>
              <th className="px-5 py-3.5 font-medium">Fuel</th>
              <th className="px-5 py-3.5 font-medium">Amount</th>
              <th className="px-5 py-3.5 font-medium">Partner</th>
              <th className="px-5 py-3.5 font-medium">Status</th>
              <th className="px-5 py-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-sm text-ink-400">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const assignable = ['pending', 'confirmed', 'assigned'].includes(o.status)
                const nextOptions = NEXT_STATUSES[o.status] || []
                const isBusy = busyId === o._id

                return (
                  <tr key={o._id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs text-ink-600">
                      {o.orderId || o._id}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-ink-900">
                      {o.user?.name || 'Customer'}
                    </td>
                    <td className="px-5 py-3.5 text-ink-600">
                      {o.fuel?.name || o.fuelType || 'Fuel'} · {o.quantity}L
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-ink-900">{formatCurrency(o.totalAmount)}</span>
                      <span className="ml-1.5 text-[10px] uppercase text-ink-400">
                        {o.paymentMethod === 'upi' ? `UPI (${o.paymentStatus})` : 'COD'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {assignable ? (
                        <select
                          disabled={isBusy}
                          value={o.deliveryPartner?._id || ''}
                          onChange={(e) => handleAssignPartner(o._id, e.target.value)}
                          className="rounded-lg border border-ink-100 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 disabled:opacity-50"
                        >
                          <option value="">Assign partner...</option>
                          {partners.map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.user?.name || 'Partner'} ({p.isAvailable ? 'Available' : 'Busy'})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-ink-500">
                          {o.deliveryPartner?.user?.name || '—'}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          STATUS_STYLES[o.status] || 'bg-ink-100 text-ink-600'
                        }`}
                      >
                        {STATUS_LABELS[o.status] || o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {nextOptions.length > 0 ? (
                        <select
                          disabled={isBusy}
                          defaultValue=""
                          onChange={(e) => {
                            const val = e.target.value
                            e.target.value = ''
                            handleStatusChange(o._id, val)
                          }}
                          className="rounded-lg border border-ink-100 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-amber-500 disabled:opacity-50"
                        >
                          <option value="">Update...</option>
                          {nextOptions.map((st) => (
                            <option key={st} value={st}>
                              {STATUS_LABELS[st] || st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-ink-400">Final</span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
