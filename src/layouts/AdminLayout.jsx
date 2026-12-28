import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  Fuel,
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react'

const NAV = [
  { to: '/access', label: 'Access Page', icon: ShieldCheck },
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/partners', label: 'Delivery partners', icon: Truck },
  { to: '/admin/customers', label: 'Customers', icon: Users },
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5 font-display text-lg font-bold text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-ink-900">
          <Fuel size={17} strokeWidth={2.5} />
        </span>
        Petrolo Admin
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-amber-500 text-ink-900' : 'text-ink-100/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon size={17} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-ink-100/70 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to site
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="hidden w-64 shrink-0 bg-ink-900 lg:block">{SidebarContent}</aside>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink-950/60 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-64 bg-ink-900" onClick={(e) => e.stopPropagation()}>
            {SidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 items-center justify-between border-b border-ink-100 bg-white px-5 lg:hidden">
          <span className="font-display font-bold">Petrolo Admin</span>
          <button onClick={() => setOpen(true)} aria-label="Open admin menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
