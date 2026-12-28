import { Link } from 'react-router-dom'
import { Fuel, Instagram, Twitter, Linkedin } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function Footer() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const isPartner = user?.role === 'partner'
  const isStaff = isAdmin || isPartner

  return (
    <footer className="border-t border-ink-100 bg-ink-900 text-ink-100">
      <div className="container-px mx-auto max-w-7xl py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-ink-900">
                <Fuel size={18} strokeWidth={2.5} />
              </span>
              PETROLO
            </div>
            <p className="mt-3 max-w-xs text-sm text-ink-400">
              Fuel when you need it. On-demand fuel delivery, reimagined for the quick-commerce era.
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Linkedin, label: 'LinkedIn' },
              ].map(({ Icon, label }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={`${label} (demo)`}
                  title={`${label} (demo)`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-ink-100 transition hover:bg-amber-500 hover:text-ink-900"
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          <FooterCol
            title="Product"
            links={
              isStaff
                ? [
                    { label: 'Access Page', to: '/access' },
                    { label: 'My profile', to: '/profile' },
                  ]
                : [
                    { label: 'Order fuel', to: '/order' },
                    { label: 'Track order', to: '/tracking' },
                    { label: 'My orders', to: '/orders' },
                    { label: 'My profile', to: '/profile' },
                  ]
            }
          />
          <FooterCol
            title="Company"
            links={[
              { label: 'About', to: '/' },
              { label: 'Careers', to: '/' },
              ...(isAdmin ? [{ label: 'Admin dashboard', to: '/admin' }] : []),
            ]}
          />
          <FooterCol
            title="Support"
            links={[
              { label: 'Help center', to: '/' },
              { label: 'Safety', to: '/' },
              { label: 'Contact us', to: '/' },
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Petrolo. Prototype for demonstration purposes only.</p>
          <p>Fuel delivery availability and prices shown are DEMO data, not a live offering.</p>
        </div>
      </div>
    </footer>
  )
}
// ... keep FooterCol the same

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="font-display text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-3 space-y-2.5">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-sm text-ink-400 transition hover:text-amber-400">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
