import { Package, IndianRupee, Users, Truck, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { getAdminDashboard } from '../../services/api.js'
import { formatCurrency } from '../../utils/pricing.js'
import Button from '../../components/Button.jsx'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await getAdminDashboard()
      setData(res.data)
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Error loading dashboard data.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  if (loading) return <div className="text-sm text-ink-400">Loading dashboard...</div>

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error || 'Error loading dashboard data.'}
        <Button size="sm" variant="outline" className="ml-3" onClick={loadDashboard}>
          Retry
        </Button>
      </div>
    )
  }

  const {
    totalCustomers = 0,
    totalOrders = 0,
    activePartners = 0,
    totalRevenue = 0,
    pendingOrders = 0,
    completedOrders = 0,
    cancelledOrders = 0,
  } = data

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900">Overview</h1>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total orders" value={totalOrders.toLocaleString('en-IN')} />
        <StatCard icon={IndianRupee} label="Revenue" value={formatCurrency(totalRevenue)} />
        <StatCard icon={Users} label="Customers" value={totalCustomers.toLocaleString('en-IN')} />
        <StatCard icon={Truck} label="Partners" value={activePartners.toLocaleString('en-IN')} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} label="Pending / active" value={pendingOrders.toLocaleString('en-IN')} />
        <StatCard icon={CheckCircle2} label="Completed" value={completedOrders.toLocaleString('en-IN')} />
        <StatCard icon={XCircle} label="Cancelled" value={cancelledOrders.toLocaleString('en-IN')} />
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
        <Icon size={17} />
      </span>
      <p className="mt-3 font-mono text-xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  )
}
