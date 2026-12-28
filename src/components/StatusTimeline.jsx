import { Check } from 'lucide-react'
import { ORDER_STATUSES } from '../context/OrderContext.jsx'

export default function StatusTimeline({ statusIndex }) {
  return (
    <ol className="space-y-0">
      {ORDER_STATUSES.map((status, i) => {
        const done = i < statusIndex
        const active = i === statusIndex
        const isLast = i === ORDER_STATUSES.length - 1

        return (
          <li key={status} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                  done
                    ? 'border-amber-500 bg-amber-500 text-white'
                    : active
                    ? 'border-amber-500 bg-white text-amber-600 animate-pulse-soft'
                    : 'border-ink-100 bg-white text-ink-300'
                }`}
              >
                {done ? <Check size={13} strokeWidth={3} /> : i + 1}
              </span>
              {!isLast && (
                <span
                  className={`w-0.5 flex-1 ${done ? 'bg-amber-500' : 'bg-ink-100'}`}
                  style={{ minHeight: '28px' }}
                />
              )}
            </div>
            <div className={`pb-7 ${isLast ? 'pb-0' : ''}`}>
              <p
                className={`text-sm font-medium ${
                  done || active ? 'text-ink-900' : 'text-ink-300'
                }`}
              >
                {status}
              </p>
              {active && <p className="mt-0.5 text-xs text-amber-600">In progress…</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
