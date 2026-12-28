import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react'

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const STYLES = {
  success: 'bg-ink-900 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-ink-700 text-white',
}

export default function Toast({ message, type = 'success', onClose }) {
  const Icon = ICONS[type] || Info

  return (
    <div
      role="status"
      className={`flex w-72 items-start gap-3 rounded-xl px-4 py-3 shadow-card-hover animate-fade-up sm:w-80 ${STYLES[type]}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0 text-amber-400" />
      <p className="flex-1 text-sm leading-snug">{message}</p>
      <button
        onClick={onClose}
        aria-label="Dismiss notification"
        className="shrink-0 text-white/60 transition hover:text-white"
      >
        <X size={16} />
      </button>
    </div>
  )
}
