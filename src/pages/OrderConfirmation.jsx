import { useEffect, useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { CheckCircle2, MapPin, Clock, ArrowRight } from 'lucide-react'
import Button from '../components/Button.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import { useOrders } from '../context/OrderContext.jsx'
import { formatCurrency } from '../utils/pricing.js'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const { getOrder, fetchOrder, fuels, loading: ordersLoading } = useOrders()
  const [show, setShow] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchFailed, setFetchFailed] = useState(false)
  const order = getOrder(orderId)

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!orderId || order) return
    let active = true
    setFetching(true)
    fetchOrder(orderId)
      .catch(() => {
        if (active) setFetchFailed(true)
      })
      .finally(() => {
        if (active) setFetching(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, order])

  if (!order) {
    if (fetching || (ordersLoading && !fetchFailed)) {
      return <LoadingScreen message="Loading order confirmation..." />
    }
    return <Navigate to="/order" replace />
  }

  const fuel = fuels.find((f) => f._id === order.fuelId)
  const isUpi = order.paymentMethod === 'upi' || order.paymentMethod === 'online'
  const formattedEta = order.eta
    ? new Date(order.eta).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : 'Soon'

  return (
    <div className="container-px mx-auto flex max-w-xl flex-col items-center py-16 text-center sm:py-24">
      <div
        className={`flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600 transition-all duration-500 ${
          show ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
      >
        <CheckCircle2 size={40} strokeWidth={1.8} />
      </div>

      <h1 className="mt-6 font-display text-2xl font-bold text-ink-900 sm:text-3xl">
        Order confirmed!
      </h1>
      <p className="mt-2 text-sm text-ink-400">
        We&apos;re getting your fuel ready. Order ID{' '}
        <span className="font-mono font-medium text-ink-700">{order.id}</span>
      </p>

      <div className="mt-8 w-full space-y-4 rounded-2xl border border-ink-100 bg-white p-6 text-left">
        <Row label="Fuel type" value={fuel?.name || order.fuelName} />
        <Row label="Quantity" value={`${order.litres} litres`} />
        <Row
          label="Payment"
          value={isUpi ? `UPI (${order.paymentStatus === 'paid' ? 'Paid' : 'Pending'})` : 'Cash on Delivery'}
        />
        <Row label={isUpi ? 'Total paid' : 'Amount due'} value={formatCurrency(order.total)} mono />
        <div className="border-t border-dashed border-ink-100 pt-4">
          <div className="flex items-start gap-2 text-sm text-ink-600">
            <MapPin size={15} className="mt-0.5 shrink-0 text-amber-600" />
            {order.address}
          </div>
          <div className="mt-2 flex items-center gap-2 text-sm text-ink-600">
            <Clock size={15} className="shrink-0 text-amber-600" />
            Estimated arrival by {formattedEta}
          </div>
        </div>
      </div>

      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <Link to={`/tracking/${order.id}`} className="flex-1">
          <Button fullWidth size="lg" icon={ArrowRight} iconPosition="right">
            Track order
          </Button>
        </Link>
        <Link to="/" className="flex-1">
          <Button fullWidth size="lg" variant="outline">
            Back to home
          </Button>
        </Link>
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-ink-400">{label}</span>
      <span className={`font-medium text-ink-900 ${mono ? 'font-mono text-base' : ''}`}>{value}</span>
    </div>
  )
}
