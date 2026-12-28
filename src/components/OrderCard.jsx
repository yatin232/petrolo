import { Link } from 'react-router-dom'
import { Fuel, ChevronRight } from 'lucide-react'
import { formatCurrency } from '../utils/pricing.js'
import { formatDate } from '../utils/format.js'
import { useOrders } from '../context/OrderContext.jsx'

const STATUS_STYLES = {
  'Order confirmed': 'bg-blue-50 text-blue-700',
  Preparing: 'bg-amber-50 text-amber-700',
  'Partner assigned': 'bg-amber-50 text-amber-700',
  'Out for delivery': 'bg-indigo-50 text-indigo-700',
  Delivered: 'bg-green-50 text-green-700',
  Cancelled: 'bg-red-50 text-red-700',
}

export default function OrderCard({ order }) {
  const { fuels } = useOrders()
  const fuel = fuels.find((f) => f._id === order.fuelId)
  const isActive = order.statusKey
    ? order.statusKey !== 'delivered' && order.statusKey !== 'cancelled'
    : order.status !== 'Delivered' && order.status !== 'Cancelled'

  return (
    <Link
      to={isActive ? `/tracking/${order.id}` : `/orders`}
      className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-ink-900/15 hover:shadow-card sm:p-5"
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${fuel?.color || '#f59e0b'}1A`, color: fuel?.color || '#f59e0b' }}
      >
        <Fuel size={19} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display font-semibold text-ink-900">
            {fuel?.name || order.fuelName || 'Fuel'}
          </p>
          <span className="font-mono text-xs text-ink-400">{order.id}</span>
        </div>
        <p className="mt-0.5 truncate text-sm text-ink-400">
          {order.litres}L · {formatDate(order.createdAt)}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="font-mono text-sm font-semibold text-ink-900">
          {formatCurrency(order.total)}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            STATUS_STYLES[order.status] || 'bg-ink-100 text-ink-600'
          }`}
        >
          {order.status}
        </span>
      </div>

      <ChevronRight size={18} className="hidden shrink-0 text-ink-300 sm:block" />
    </Link>
  )
}
