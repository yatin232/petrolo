import { useState, useEffect, useCallback } from 'react'
import { getAdminCustomers } from '../../services/api.js'
import Button from '../../components/Button.jsx'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await getAdminCustomers()
      setCustomers(res.data || [])
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Failed to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  if (loading) return <div className="text-sm text-ink-400">Loading customers...</div>

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
        <Button size="sm" variant="outline" className="ml-3" onClick={loadCustomers}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Customers</h1>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
              <th className="px-5 py-3.5 font-medium">Customer</th>
              <th className="px-5 py-3.5 font-medium">Email</th>
              <th className="px-5 py-3.5 font-medium">Phone</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-5 py-8 text-center text-sm text-ink-400">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="border-b border-ink-100 last:border-0 hover:bg-ink-50/60">
                  <td className="px-5 py-3.5 font-medium text-ink-900">{c.name || 'Customer'}</td>
                  <td className="px-5 py-3.5 text-ink-600">{c.email || '—'}</td>
                  <td className="px-5 py-3.5 text-ink-500">{c.mobile || c.phone || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
