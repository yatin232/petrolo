import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-amber-500 text-ink-900 hover:bg-amber-400 active:bg-amber-600 shadow-glow disabled:bg-amber-200',
  dark: 'bg-ink-900 text-white hover:bg-ink-700 active:bg-ink-950 disabled:bg-ink-400',
  outline:
    'bg-transparent border border-ink-900/15 text-ink-900 hover:border-ink-900/40 hover:bg-ink-900/5',
  ghost: 'bg-transparent text-ink-900 hover:bg-ink-900/5',
  danger: 'bg-red-600 text-white hover:bg-red-500',
}

const SIZES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-3 text-sm',
  lg: 'px-7 py-3.5 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-70 ${VARIANTS[variant]} ${SIZES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={16} />}
          {children}
          {Icon && iconPosition === 'right' && <Icon size={16} />}
        </>
      )}
    </button>
  )
}
