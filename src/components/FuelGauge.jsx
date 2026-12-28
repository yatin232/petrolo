/**
 * FuelGauge — the site's signature visual motif.
 * A semi-circular analog gauge, like the meter on a fuel pump,
 * that fills with amber as `percent` increases.
 */
export default function FuelGauge({ percent = 0, size = 180, label, valueLabel }) {
  const clamped = Math.max(0, Math.min(100, percent))
  const needleAngle = -90 + (clamped / 100) * 180 // -90deg (empty) to +90deg (full)

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <svg
        viewBox="0 0 200 110"
        width={size}
        height={(size * 110) / 200}
        role="img"
        aria-label={label ? `${label}: ${clamped}%` : `Gauge at ${clamped}%`}
      >
        {/* Track */}
        <path
          d="M 15 100 A 85 85 0 0 1 185 100"
          fill="none"
          stroke="#E4E7EC"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Fill */}
        <path
          d="M 15 100 A 85 85 0 0 1 185 100"
          fill="none"
          stroke="#FF8A1E"
          strokeWidth="14"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - clamped}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        {/* Ticks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const angle = (-180 + (tick / 100) * 180) * (Math.PI / 180)
          const x1 = 100 + 70 * Math.cos(angle)
          const y1 = 100 + 70 * Math.sin(angle)
          const x2 = 100 + 82 * Math.cos(angle)
          const y2 = 100 + 82 * Math.sin(angle)
          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#5B6472"
              strokeWidth="2"
              opacity="0.35"
            />
          )
        })}
        {/* Needle */}
        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: '100px 100px',
            transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <line x1="100" y1="100" x2="100" y2="34" stroke="#0A0E14" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="7" fill="#0A0E14" />
      </svg>
      {valueLabel && (
        <p className="-mt-1 font-mono text-2xl font-semibold text-ink-900">{valueLabel}</p>
      )}
      {label && <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</p>}
    </div>
  )
}
