import { Star } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { getAdminPartners } from '../../services/api.js'
import Button from '../../components/Button.jsx'

function getInitials(name) {
  return String(name || 'P')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'P'
}

export default function AdminPartners() {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPartners = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await getAdminPartners()
      setPartners(res.data || [])
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Failed to load delivery partners.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPartners()
  }, [loadPartners])

  if (loading) return <div className="text-sm text-ink-400">Loading delivery partners...</div>

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
        <Button size="sm" variant="outline" className="ml-3" onClick={loadPartners}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Delivery partners</h1>
        </div>
      </div>

      {partners.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-100 bg-white/60 p-8 text-center text-sm text-ink-400">
          No delivery partners found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <div key={p._id} className="rounded-2xl border border-ink-100 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-900 font-display font-bold text-white">
                  {getInitials(p.user?.name)}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    p.isAvailable ? 'bg-green-50 text-green-700' : 'bg-ink-100 text-ink-500'
                  }`}
                >
                  {p.isAvailable ? 'On duty' : 'Off duty'}
                </span>
              </div>
              <p className="mt-3 font-display font-semibold text-ink-900">
                {p.user?.name || 'Unnamed partner'}
              </p>
              <p className="text-xs text-ink-400">{p.vehicleType || 'Bike'}</p>
              <div className="mt-3 flex items-center justify-between text-sm text-ink-600">
                <span className="flex items-center gap-1">
                  <Star size={13} className="fill-amber-500 text-amber-500" />
                  {p.rating ?? 'N/A'}
                </span>
                <span>{Number(p.totalDeliveries || 0).toLocaleString('en-IN')} deliveries</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
