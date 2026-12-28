import { Check, Droplet } from 'lucide-react'
import { formatCurrency } from '../utils/pricing.js'

export default function FuelCard({ fuel, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(fuel.id)}
      className={`group relative flex flex-1 flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left transition-all duration-150 ${
        selected
          ? 'border-amber-500 bg-amber-50 shadow-glow'
          : 'border-ink-100 bg-white hover:border-ink-900/20 hover:shadow-card'
      }`}
    >
      {selected && (
        <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white">
          <Check size={14} strokeWidth={3} />
        </span>
      )}
      <span
        className="flex h-11 w-11 items-center justify-center rounded-xl"
        style={{ backgroundColor: `${fuel.color}1A`, color: fuel.color }}
      >
        <Droplet size={20} strokeWidth={2.2} />
      </span>
      <div>
        <p className="font-display text-lg font-semibold text-ink-900">{fuel.name}</p>
        <p className="text-sm text-ink-400">{fuel.description}</p>
      </div>
      <p className="font-mono text-base font-semibold text-ink-900">
        {formatCurrency(fuel.pricePerLitre)}
        <span className="text-xs font-normal text-ink-400"> /litre · demo</span>
      </p>
    </button>
  )
}
