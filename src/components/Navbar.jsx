import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { MapPin, Menu, User, X, Fuel } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { formatShortAddress, useAddress } from '../context/AddressContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Button from './Button.jsx'
import LocationSelector from './LocationSelector.jsx'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()
  const { currentAddress, saveAddress } = useAddress()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const location = currentAddress ? formatShortAddress(currentAddress) : 'Select location'

  const isStaff = isAuthenticated && (user?.role === 'admin' || user?.role === 'partner')

  const links = [
    { to: '/', label: 'Home' },
    ...(isStaff
      ? [
          { to: '/access', label: 'Access Page' },
          { to: '/profile', label: 'Profile' },
        ]
      : isAuthenticated && user?.role === 'customer'
      ? [
          { to: '/order', label: 'Order Fuel' },
          { to: '/tracking', label: 'Track Order' },
          { to: '/orders', label: 'My Orders' },
          { to: '/profile', label: 'Profile' },
        ]
      : []),
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-ink-50/90 backdrop-blur-md">
      <nav className="container-px mx-auto flex h-16 max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-ink-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 text-amber-500">
            <Fuel size={18} strokeWidth={2.5} />
          </span>
          PETROLO
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-ink-900 text-white' : 'text-ink-500 hover:bg-ink-900/5 hover:text-ink-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && !isStaff && (
            <button
              onClick={() => setLocationOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-ink-100 px-3 py-2 text-sm text-ink-600 transition hover:border-ink-900/20"
            >
              <MapPin size={15} className="text-amber-600" />
              <span className="max-w-[120px] truncate">{location}</span>
            </button>
          )}

          {isAuthenticated ? (
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 rounded-lg border border-ink-100 px-3 py-2 text-sm font-medium text-ink-900 transition hover:border-ink-900/20"
            >
              <User size={15} />
              {user?.name}
            </button>
          ) : (
            <Button variant="dark" size="sm" onClick={() => navigate('/login')}>
              Log in
            </Button>
          )}
        </div>

        <button
          className="p-2 lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-ink-950/60 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="ml-auto flex h-full w-72 flex-col gap-1 bg-orange-50 p-5 shadow-card-hover"

            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-bold">Menu</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            {links
              .filter((link) => link.label !== 'Profile')
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg border border-ink-100 px-4 py-3 text-sm font-medium transition-colors bg-white ${
                      isActive ? 'bg-ink-900 text-white border-ink-900' : 'text-ink-700 hover:bg-ink-50 hover:border-ink-200'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            <div className="mt-auto pt-4 border-t border-ink-100">
              {isAuthenticated ? (
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => {
                    navigate('/profile')
                    setMobileOpen(false)
                  }}
                  className="!justify-start !text-left"
                >
                  Profile
                </Button>
              ) : (
                <Button
                  variant="dark"
                  fullWidth
                  onClick={() => {
                    navigate('/login')
                    setMobileOpen(false)
                  }}
                >
                  Log in
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <LocationSelector
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        onSelect={async (loc) => {
          try {
            const savedLocation = await saveAddress(loc)
            if (savedLocation) {
              showToast('Location updated successfully', 'success')
            }
            return savedLocation
          } catch (error) {
            showToast(error.message || 'Could not save location', 'error')
            throw error
          }
        }}
      />
    </header>
  )
}
