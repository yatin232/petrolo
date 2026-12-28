import { Minus, Plus } from 'lucide-react'

export default function QuantitySelector({ value, min = 5, max = 50, step = 5, onChange }) {
  const decrease = () => onChange(Math.max(min, value - step))
  const increase = () => onChange(Math.min(max, value + step))

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={decrease}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-100 text-ink-900 transition hover:border-amber-500 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus size={17} />
      </button>
      <div className="w-24 text-center">
        <p className="font-mono text-2xl font-bold text-ink-900">{value}</p>
        <p className="text-xs text-ink-400">litres</p>
      </div>
      <button
        onClick={increase}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-100 text-ink-900 transition hover:border-amber-500 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={17} />
      </button>
    </div>
  )
}
