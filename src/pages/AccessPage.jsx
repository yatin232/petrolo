import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Truck,
  Users,
  User,
  Hand,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import {
  getAdminDashboard,
  getPartnerProfile,
  getPartnerOrders,
  getAvailablePartnerOrders,
} from '../services/api.js'
import { formatCurrency } from '../utils/pricing.js'

export default function AccessPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const [adminStats, setAdminStats] = useState(null)
  const [partnerInfo, setPartnerInfo] = useState(null)
  const [assignedCount, setAssignedCount] = useState(0)
  const [availableCount, setAvailableCount] = useState(0)
  const [statsLoading, setStatsLoading] = useState(false)

  const role = user?.role

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true

    const load = async () => {
      setStatsLoading(true)
      try {
        if (role === 'admin') {
          const res = await getAdminDashboard()
          if (active) setAdminStats(res?.data || null)
        } else if (role === 'partner') {
          const [profRes, myRes, availRes] = await Promise.all([
            getPartnerProfile(),
            getPartnerOrders(),
            getAvailablePartnerOrders(),
          ])
          if (active) {
            setPartnerInfo(profRes?.data || null)
            setAssignedCount((myRes?.data || []).length)
            setAvailableCount((availRes?.data || []).length)
          }
        }
      } catch (err) {
        console.error('Access page stats failed:', err)
      } finally {
        if (active) setStatsLoading(false)
      }
    }

    if (role === 'admin' || role === 'partner') {
      load()
    }

    return () => {
      active = false
    }
  }, [isAuthenticated, role])

  if (authLoading) return <LoadingScreen message="Loading access page..." />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: '/access' }} replace />
  if (role !== 'admin' && role !== 'partner') return <Navigate to="/profile" replace />

  const isAdmin = role === 'admin'

  const adminCards = [
    {
      title: 'Overview Dashboard',
      description: 'Monitor revenue, customers, partners, and order totals.',
      to: '/admin',
      icon: LayoutDashboard,
      badge: adminStats ? `${adminStats.totalOrders ?? 0} orders` : null,
    },
    {
      title: 'Manage Orders',
      description: 'Confirm orders, assign delivery partners, and update statuses.',
      to: '/admin/orders',
      icon: Package,
      badge: adminStats ? `${adminStats.pendingOrders ?? 0} active` : null,
    },
    {
      title: 'Delivery Partners',
      description: 'View partner availability, vehicles, ratings, and completed trips.',
      to: '/admin/partners',
      icon: Truck,
      badge: adminStats ? `${adminStats.activePartners ?? 0} partners` : null,
    },
    {
      title: 'Customers',
      description: 'Browse registered customer accounts, emails, and mobile numbers.',
      to: '/admin/customers',
      icon: Users,
      badge: adminStats ? `${adminStats.totalCustomers ?? 0} customers` : null,
    },
    {
      title: 'Profile & Account',
      description: 'Update your account details or sign out.',
      to: '/profile',
      icon: User,
      badge: null,
    },
  ]

  const partnerCards = [
    {
      title: 'Partner Dashboard',
      description: 'Toggle availability, update live location, and manage deliveries.',
      to: '/partner',
      icon: Truck,
      badge: partnerInfo
        ? partnerInfo.isAvailable
          ? 'Available'
          : 'Unavailable'
        : null,
    },
    {
      title: 'Available Confirmed Orders',
      description: 'View and claim unassigned confirmed orders ready for delivery.',
      to: '/partner',
      icon: Hand,
      badge: !statsLoading ? `${availableCount} open` : null,
    },
    {
      title: 'Assigned Orders',
      description: 'Track orders assigned to you by admin or claimed from the queue.',
      to: '/partner',
      icon: Package,
      badge: !statsLoading ? `${assignedCount} assigned` : null,
    },
    {
      title: 'Update Live Location',
      description: 'Share your current GPS coordinates from the partner dashboard.',
      to: '/partner',
      icon: MapPin,
      badge: null,
    },
    {
      title: 'Profile & Account',
      description: 'View your partner account details or sign out.',
      to: '/profile',
      icon: User,
      badge: null,
    },
  ]

  const cards = isAdmin ? adminCards : partnerCards

  return (
    <div className="container-px mx-auto max-w-6xl py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ink-900 p-7 text-white sm:p-9">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-400">
            <ShieldCheck size={14} />
            {isAdmin ? 'Admin Access' : 'Partner Access'}
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
            Welcome back, {user?.name || (isAdmin ? 'Admin' : 'Partner')}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-ink-100/70">
            {isAdmin
              ? 'Everything you need to manage PETROLO orders, delivery partners, and customers in one place.'
              : 'Everything you need to manage availability, claim confirmed orders, and complete deliveries.'}
          </p>
        </div>

        <Link
          to={isAdmin ? '/admin' : '/partner'}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-ink-900 transition hover:bg-amber-400"
        >
          {isAdmin ? 'Open Admin Panel' : 'Open Partner Dashboard'}
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Live summary strip */}
      {isAdmin && adminStats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryChip icon={Package} label="Total orders" value={adminStats.totalOrders ?? 0} />
          <SummaryChip icon={Clock} label="Pending / active" value={adminStats.pendingOrders ?? 0} />
          <SummaryChip icon={CheckCircle2} label="Completed" value={adminStats.completedOrders ?? 0} />
          <SummaryChip
            icon={LayoutDashboard}
            label="Revenue"
            value={formatCurrency(adminStats.totalRevenue ?? 0)}
          />
        </div>
      )}

      {!isAdmin && partnerInfo && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <SummaryChip icon={Hand} label="Claimable orders" value={availableCount} />
          <SummaryChip icon={Package} label="Your assigned orders" value={assignedCount} />
          <SummaryChip
            icon={CheckCircle2}
            label="Total deliveries"
            value={partnerInfo.totalDeliveries ?? 0}
          />
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-4 font-display text-lg font-semibold text-ink-900">
          {isAdmin ? 'Admin tools' : 'Partner tools'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-amber-500 hover:shadow-card"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-ink-900">
                    <card.icon size={20} />
                  </span>
                  {card.badge && (
                    <span className="rounded-full bg-ink-50 px-2.5 py-0.5 text-xs font-medium text-ink-600">
                      {card.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-ink-900">
                  {card.title}
                </h3>
                <p className="mt-1 text-sm text-ink-400">{card.description}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 group-hover:text-amber-700">
                Open
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function SummaryChip({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
        <Icon size={18} />
      </span>
      <div>
        <p className="font-mono text-lg font-bold text-ink-900">{value}</p>
        <p className="text-xs text-ink-400">{label}</p>
      </div>
    </div>
  )
}
