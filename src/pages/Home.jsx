import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  MapPinned,
  Zap,
  ShieldCheck,
  MousePointerClick,
  ChevronDown,
  Star,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import FuelCard from '../components/FuelCard.jsx'
import QuantitySelector from '../components/QuantitySelector.jsx'
import FuelGauge from '../components/FuelGauge.jsx'
import Button from '../components/Button.jsx'
import { getFuels } from '../services/api.js'
import { formatCurrency } from '../utils/pricing.js'
import { TESTIMONIALS, FAQS, BENEFITS, HOW_IT_WORKS } from '../data/content.js'

const BENEFIT_ICONS = { fast: Zap, easy: MousePointerClick, tracking: MapPinned, secure: ShieldCheck }

export default function Home() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const isStaff = isAuthenticated && (user?.role === 'admin' || user?.role === 'partner')
  const [fuelTypes, setFuelTypes] = useState([])
  const [fuelId, setFuelId] = useState('')
  const [litres, setLitres] = useState(10)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await getFuels()
        const fuels = response?.data || response || []
        const normalized = (fuels || []).map((fuel) => ({
          id: fuel._id || fuel.type,
          name: fuel.name,
          description: `${fuel.name} delivery`,
          pricePerLitre: Number(fuel.pricePerLiter || 0),
          color: fuel.type === 'diesel' ? '#3A4150' : '#FF8A1E',
          minLitres: 5,
          maxLitres: fuel.type === 'diesel' ? 100 : 50,
          type: fuel.type,
        }))
        setFuelTypes(normalized)
        if (!fuelId && normalized.length > 0) {
          const initial = normalized[0]
          setFuelId(initial.id)
          setLitres((prev) => Math.max(initial.minLitres, Math.min(initial.maxLitres, prev)))
        }
      } catch (error) {
        console.error('Failed to load fuels:', error)
      }
    }

    load()
  }, [])

  const handleSelectFuel = (nextId) => {
    setFuelId(nextId)
    const nextFuel = fuelTypes.find((f) => f.id === nextId)
    if (nextFuel) {
      setLitres((prev) => Math.max(nextFuel.minLitres, Math.min(nextFuel.maxLitres, prev)))
    }
  }

  const fuel = fuelTypes.find((f) => f.id === fuelId) || fuelTypes[0] || {}
  const fuelPrice = Number(fuel.pricePerLitre || 0)
  const deliveryFee = 20
  const total = fuelPrice * litres + deliveryFee
  const maxLitres = Number(fuel.maxLitres || 50)
  const percent = Math.round((litres / maxLitres) * 100)

  const goToOrder = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/order' } })
    } else {
      navigate('/order', { state: { fuelId, litres } })
    }
  }

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-ink-100 bg-ink-900">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-hazard-stripe opacity-70" />
        <div className="container-px mx-auto grid max-w-7xl items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="badge-demo">Prototype demo · not yet live everywhere</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-[3.25rem]">
              Running low? <br /> We&apos;ve got you covered.
            </h1>
            <p className="mt-5 max-w-md text-base text-ink-100/70 sm:text-lg">
              Petrolo brings fuel to your doorstep — car, generator, or fleet. Order in
              seconds, track it live, skip the station queue.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isStaff ? (
                <Button size="lg" icon={ArrowRight} iconPosition="right" onClick={() => navigate('/access')}>
                  Access Page
                </Button>
              ) : (
                <>
                  <Button size="lg" icon={ArrowRight} iconPosition="right" onClick={goToOrder}>
                    Order Fuel
                  </Button>
                  {isAuthenticated && (
                    <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/5" onClick={() => navigate('/tracking')}>
                      Track Order
                    </Button>
                  )}
                </>
              )}
            </div>
            <p className="mt-6 font-mono text-xs text-ink-100/40">
              Fast. Reliable. On demand.
            </p>
          </div>

          {/* Right hero card: staff access hub vs customer quick order preview */}
          {isStaff ? (
            <div className="animate-fade-up rounded-3xl bg-white p-6 shadow-card-hover sm:p-8" style={{ animationDelay: '0.1s' }}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-ink-900">
                  {user?.role === 'admin' ? 'Admin workspace' : 'Partner workspace'}
                </h2>
                <span className="badge-demo">{user?.role}</span>
              </div>
              <p className="text-sm text-ink-500">
                {user?.role === 'admin'
                  ? 'Manage orders, assign delivery partners, and view customer accounts from your Access Page.'
                  : 'View assigned orders, claim unassigned confirmed orders, and update delivery status from your Access Page.'}
              </p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {user?.role === 'admin' ? (
                  <>
                    <Link to="/admin" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Overview</Link>
                    <Link to="/admin/orders" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Manage Orders</Link>
                    <Link to="/admin/partners" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Delivery Partners</Link>
                    <Link to="/admin/customers" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Customers</Link>
                  </>
                ) : (
                  <>
                    <Link to="/partner" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Partner Dashboard</Link>
                    <Link to="/profile" className="rounded-xl border border-ink-100 px-4 py-3 text-sm font-medium text-ink-900 transition hover:border-amber-500 hover:bg-amber-50">Profile &amp; Account</Link>
                  </>
                )}
              </div>
              <Button fullWidth className="mt-5" icon={ArrowRight} iconPosition="right" onClick={() => navigate('/access')}>
                Open Access Page
              </Button>
            </div>
          ) : (
            <div className="animate-fade-up rounded-3xl bg-white p-6 shadow-card-hover sm:p-8" style={{ animationDelay: '0.1s' }}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-ink-900">Quick order preview</h2>
                <span className="badge-demo">Demo prices</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {fuelTypes.map((f) => (
                  <FuelCard key={f.id} fuel={f} selected={fuelId === f.id} onSelect={handleSelectFuel} />
                ))}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-ink-50 p-5">
                <QuantitySelector
                  value={litres}
                  min={fuel.minLitres || 5}
                  max={fuel.maxLitres || 50}
                  onChange={setLitres}
                />
                <FuelGauge percent={percent} size={112} valueLabel={`${litres}L`} />
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-ink-400">Estimated total</p>
                  <p className="font-mono text-2xl font-bold text-ink-900">{formatCurrency(total)}</p>
                </div>
                <Button icon={ArrowRight} iconPosition="right" onClick={goToOrder}>
                  Continue
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-px mx-auto max-w-7xl py-20">
        <div className="mb-12 max-w-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            The process
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink-900">How Petrolo works</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {HOW_IT_WORKS.map((s) => (
            <div key={s.step} className="rounded-2xl border border-ink-100 bg-white p-6">
              <span className="font-mono text-3xl font-bold text-amber-500">
                {String(s.step).padStart(2, '0')}
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold text-ink-900">{s.title}</h3>
              <p className="mt-1.5 text-sm text-ink-400">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="bg-ink-900 py-20">
        <div className="container-px mx-auto max-w-7xl">
          <div className="mb-12 max-w-lg">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Why Petrolo
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">Built for on-demand fuel</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b) => {
              const Icon = BENEFIT_ICONS[b.id]
              return (
                <div key={b.id} className="rounded-2xl bg-white/5 p-6 transition hover:bg-white/10">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">{b.title}</h3>
                  <p className="mt-1.5 text-sm text-ink-100/60">{b.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-px mx-auto max-w-7xl py-20">
        <div className="mb-12 max-w-lg">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Trusted by early users
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink-900">What people are saying</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="rounded-2xl border border-ink-100 bg-white p-6">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < t.rating ? 'fill-amber-500 text-amber-500' : 'text-ink-100'}
                  />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-600">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5">
                <p className="text-sm font-semibold text-ink-900">{t.name}</p>
                <p className="text-xs text-ink-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-ink-100 bg-white py-20">
        <div className="container-px mx-auto max-w-3xl">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">FAQ</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink-900">Common questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <FaqItem key={f.id} faq={f} />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container-px mx-auto max-w-7xl py-20">
        <div className="flex flex-col items-center gap-5 rounded-3xl bg-ink-900 px-6 py-14 text-center">
          <h2 className="max-w-lg font-display text-3xl font-bold text-white">
            {isStaff ? 'Manage everything from your Access Page.' : 'Never run on empty again.'}
          </h2>
          <Button
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => (isStaff ? navigate('/access') : goToOrder())}
          >
            {isStaff ? 'Open Access Page' : 'Order fuel now'}
          </Button>
        </div>
      </section>
    </div>
  )
}

function FaqItem({ faq }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-xl border border-ink-100 bg-ink-50/50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={open}
      >
        <span className="font-medium text-ink-900">{faq.q}</span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <p className="px-5 pb-4 text-sm leading-relaxed text-ink-500">{faq.a}</p>}
    </div>
  )
}
