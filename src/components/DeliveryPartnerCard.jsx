import { Phone, Star } from 'lucide-react'
import { useToast } from '../context/ToastContext.jsx'

export default function DeliveryPartnerCard({ partner }) {
  const { showToast } = useToast()

  if (!partner) {
    return (
      <div className="rounded-2xl border border-ink-100 bg-white p-4 text-sm text-ink-500">
        Delivery partner not assigned yet.
      </div>
    )
  }

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-4">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink-900 font-display text-base font-bold text-white">
        {(partner.name || partner.user?.name || 'P')
          .split(' ')
          .map((n) => n[0])
          .join('')}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-display font-semibold text-ink-900">{partner.name || partner.user?.name || 'Partner'}</p>
        <p className="truncate text-xs text-ink-400">{partner.vehicle || partner.phone || 'Delivery partner'}</p>
        <div className="mt-1 flex items-center gap-1 text-xs text-ink-500">
          <Star size={12} className="fill-amber-500 text-amber-500" />
          {partner.rating || 'N/A'} · {Number(partner.trips || partner.totalDeliveries || 0).toLocaleString('en-IN')} trips
        </div>
      </div>

      <button
        onClick={() => showToast(`Calling ${partner.name || partner.user?.name || 'Partner'} (demo — no real call placed)`, 'info')}
        aria-label={`Call ${partner.name || partner.user?.name || 'Partner'}`}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-ink-900 transition hover:bg-amber-400"
      >
        <Phone size={17} />
      </button>
    </div>
  )
}
