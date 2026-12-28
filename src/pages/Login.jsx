import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Fuel, ArrowRight } from 'lucide-react'
import Button from '../components/Button.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const OTP_LENGTH = 6
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

function normalizeMobileNumber(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!digits) return ''

  const normalized = digits.startsWith('91') && digits.length > 10 ? digits.slice(2) : digits
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return ''
  }

  return `+91${normalized}`
}

export default function Login() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''))
  const [otpSent, setOtpSent] = useState(false)
  const [error, setError] = useState('')
  const [errorField, setErrorField] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const otpRefs = useRef([])
  const navigate = useNavigate()
  const location = useLocation()
  const { sendOtp, verifyOtp, registerUser } = useAuth()
  const { showToast } = useToast()

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = setInterval(() => {
      setResendCooldown((current) => (current > 0 ? current - 1 : 0))
    }, 1000)

    return () => clearInterval(timer)
  }, [resendCooldown])

  const resetOtp = () => {
    setOtp(Array(OTP_LENGTH).fill(''))
    setTimeout(() => otpRefs.current[0]?.focus(), 0)
  }

  const handleModeChange = (nextMode) => {
    setMode(nextMode)
    setName('')
    setMobile('')
    setOtpSent(false)
    setError('')
    setErrorField('')
    resetOtp()
  }

  const handleSendOtp = async () => {
    const normalizedEmail = normalizeEmail(email)
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setError('Enter a valid email address')
      setErrorField('email')
      return
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Name is required')
        setErrorField('name')
        return
      }

      const normalizedMobile = normalizeMobileNumber(mobile)
      if (!normalizedMobile) {
        setError('Enter a valid Indian mobile number')
        setErrorField('mobile')
        return
      }
    }

    setError('')
    setErrorField('')
    setLoading(true)

    try {
      await sendOtp(normalizedEmail, mode === 'login' ? 'login' : 'signup')
      setOtpSent(true)
      setResendCooldown(60)
      resetOtp()
      showToast('OTP sent to your email', 'success')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Unable to send OTP')
      showToast(err.message || 'Unable to send OTP', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (value, index) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const nextOtp = [...otp]
    nextOtp[index] = digit
    setOtp(nextOtp)

    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (event, index) => {
    if (event.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        otpRefs.current[index - 1]?.focus()
        return
      }

      const nextOtp = [...otp]
      nextOtp[index] = ''
      setOtp(nextOtp)

      if (index > 0) {
        otpRefs.current[index - 1]?.focus()
      }
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }

    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpPaste = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
    if (!pasted) return
    event.preventDefault()
    const nextOtp = Array(OTP_LENGTH).fill('')
    for (let i = 0; i < pasted.length; i += 1) {
      nextOtp[i] = pasted[i]
    }
    setOtp(nextOtp)
    setError('')
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1)
    otpRefs.current[focusIdx]?.focus()
  }

  const handleOtpVerify = async () => {
    const otpValue = otp.join('')
    if (otpValue.length !== OTP_LENGTH) {
      setError('Enter the 6-digit OTP')
      return
    }

    setError('')
    setLoading(true)

    try {
      const purpose = mode === 'login' ? 'login' : 'signup'
      const response = await verifyOtp(normalizeEmail(email), otpValue, purpose)

      if (mode === 'signup') {
        // If user already exists (e.g., registered but not email verified yet),
        // we might get user data back. If new, we proceed to registration.
        if (response.data?.user) {
            // Already exists, just log them in if verified
            showToast('Account already exists, logging you in', 'success')
            navigate('/profile')
            return
        }

        const payload = {
          name: name.trim(),
          mobile: normalizeMobileNumber(mobile),
          email: normalizeEmail(email),
          otpVerificationToken: response?.data?.otpVerificationToken || '',
        }

        await registerUser(payload)
        showToast('Account created successfully', 'success')
        
        let destination = location.state?.from
        if (!destination) {
            // After signup, role is always customer
            destination = '/profile'
        }
        navigate(destination)
        return
      }

      showToast('Logged in successfully', 'success')
      let destination = location.state?.from
      if (!destination) {
          const user = response.data?.user
          if (user?.role === 'admin') destination = '/admin'
          else if (user?.role === 'partner') destination = '/partner'
          else destination = '/profile'
      }
      navigate(destination)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Verification failed')
      showToast(err.message || 'Verification failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-ink-50 px-5 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-ink-100 bg-white p-7 shadow-card">
        <div className="mb-6 flex items-center gap-2 font-display text-xl font-bold text-ink-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-900 text-amber-500">
            <Fuel size={18} strokeWidth={2.5} />
          </span>
          PETROLO
        </div>

        <h1 className="font-display text-xl font-semibold text-ink-900">{mode === 'login' ? 'Log in to continue' : 'Create your account'}</h1>
        <p className="mt-1 text-sm text-ink-400">
          {mode === 'login' ? 'Enter your email to receive a verification code.' : 'Enter your details to create an account.'}
        </p>

        {!otpSent && mode === 'signup' && (
          <div className="mt-6">
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink-700">
              Name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errorField === 'name') { setError(''); setErrorField('') }
              }}
              placeholder="Enter your full name"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 ${
                errorField === 'name' ? 'border-red-400' : 'border-ink-100'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
            />
          </div>
        )}

        {!otpSent && mode === 'signup' && (
          <div className="mt-6">
            <label htmlFor="mobile" className="mb-1.5 block text-sm font-medium text-ink-700">
              Mobile Number
            </label>
            <input
              id="mobile"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value)
                if (errorField === 'mobile') { setError(''); setErrorField('') }
              }}
              placeholder="+91 98765 43210"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 ${
                errorField === 'mobile' ? 'border-red-400' : 'border-ink-100'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
            />
          </div>
        )}

        {!otpSent && (
          <div className="mt-6">
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errorField === 'email') { setError(''); setErrorField('') }
              }}
              placeholder="user@example.com"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 ${
                errorField === 'email' ? 'border-red-400' : 'border-ink-100'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
            />
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        )}

        {!otpSent && (
          <Button fullWidth size="lg" className="mt-5" icon={ArrowRight} iconPosition="right" loading={loading} onClick={handleSendOtp}>
            Send OTP
          </Button>
        )}

        {otpSent && (
          <div className="mt-6 rounded-2xl border border-ink-100 bg-ink-50 p-4">
            <p className="text-center text-sm font-medium text-ink-700">Enter verification code</p>
            <p className="mt-1 text-center text-xs text-ink-400">We sent a 6-digit code to {normalizeEmail(email)}</p>

            <div className="mt-5 grid grid-cols-6 gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    otpRefs.current[index] = element
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, index)}
                  onKeyDown={(e) => handleOtpKeyDown(e, index)}
                  onPaste={handleOtpPaste}
                  className="h-11 rounded-xl border border-ink-200 bg-white text-center text-base font-semibold text-ink-900 outline-none transition focus:border-amber-500"
                />
              ))}
            </div>

            {error && <p className="mt-3 text-center text-xs text-red-500">{error}</p>}

            <Button fullWidth size="lg" className="mt-5" icon={ArrowRight} iconPosition="right" loading={loading} onClick={handleOtpVerify}>
              {mode === 'login' ? 'Verify & Continue' : 'Verify & Create Account'}
            </Button>

            <div className="mt-3 flex items-center justify-center gap-3 text-sm text-ink-600">
              <button
                type="button"
                className="font-medium hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={resendCooldown > 0 || loading}
                onClick={handleSendOtp}
              >
                {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
              </button>
              <span className="text-ink-300">|</span>
              <button
                type="button"
                className="font-medium hover:text-ink-900"
                onClick={() => {
                  setOtpSent(false)
                  setError('')
                  resetOtp()
                }}
              >
                Change email
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 text-center text-sm text-ink-500">
          {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
          <button
            type="button"
            className="font-semibold text-ink-900 underline decoration-amber-500 underline-offset-2"
            onClick={() => handleModeChange(mode === 'login' ? 'signup' : 'login')}
          >
            {mode === 'login' ? 'Create account' : 'Log in'}
          </button>
        </div>
      </div>
    </div>
  )
}
