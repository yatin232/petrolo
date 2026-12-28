import { formatCurrency } from '../utils/pricing.js'

export default function OrderSummary({ fuel, litres, fuelCost, deliveryFee, total }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-ink-900">Order summary</h3>
        <span className="badge-demo">Demo pricing</span>
      </div>

      <div className="space-y-2.5 text-sm">
        <Row label={`${fuel?.name || 'Fuel'} × ${litres}L`} value={formatCurrency(fuelCost)} />
        <Row label="Delivery fee" value={formatCurrency(deliveryFee)} />
      </div>

      <div className="my-4 border-t border-dashed border-ink-100" />

      <div className="flex items-center justify-between">
        <span className="font-display text-base font-semibold text-ink-900">Total</span>
        <span className="font-mono text-xl font-bold text-ink-900">{formatCurrency(total)}</span>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-ink-500">
      <span>{label}</span>
      <span className="font-mono text-ink-900">{value}</span>
    </div>
  )
}
