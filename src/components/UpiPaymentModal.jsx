import { useState, useEffect } from 'react'
import { ShieldCheck, Smartphone, QrCode, CheckCircle2 } from 'lucide-react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import { formatCurrency } from '../utils/pricing.js'

const UPI_REGEX = /^[\w.\-]{2,}@[a-zA-Z]{2,}$/

export default function UpiPaymentModal({
  open,
  onClose,
  amount = 0,
  initialUpiId = '',
  mode = 'pay', // 'pay' for checkout, 'save' for saving default UPI in profile
  onConfirm,
}) {
  const [tab, setTab] = useState('upi_id') // 'upi_id' | 'qr'
  const [upiId, setUpiId] = useState(initialUpiId)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (open) {
      setUpiId(initialUpiId || '')
      setError('')
      setProcessing(false)
      setTab('upi_id')
    }
  }, [open, initialUpiId])

  const handleSubmit = async () => {
    const clean = upiId.trim().toLowerCase()
    if (tab === 'upi_id' && !UPI_REGEX.test(clean)) {
      setError('Enter a valid UPI ID (e.g. name@okaxis or 9876543210@upi)')
      return
    }

    const effectiveUpi = tab === 'qr' ? clean || 'petrolo.demo@upi' : clean
    setError('')
    setProcessing(true)
    try {
      await onConfirm(effectiveUpi)
    } catch (err) {
      setError(err?.message || 'UPI payment failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={processing ? () => {} : onClose}
      title={mode === 'save' ? 'Set up UPI payment' : 'UPI Payment Window'}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-ink-900">
              <Smartphone size={18} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Demo UPI Gateway
              </p>
              <p className="text-xs text-amber-700">No real money is charged</p>
            </div>
          </div>
          {mode === 'pay' && (
            <p className="font-mono text-lg font-bold text-ink-900">{formatCurrency(amount)}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink-50 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('upi_id')
              setError('')
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'upi_id'
                ? 'bg-white text-ink-900 shadow-sm'
                : 'text-ink-500 hover:text-ink-900'
            }`}
          >
            Enter UPI ID
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('qr')
              setError('')
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              tab === 'qr'
                ? 'bg-white text-ink-900 shadow-sm'
                : 'text-ink-500 hover:text-ink-900'
            }`}
          >
            Scan QR (Demo)
          </button>
        </div>

        {tab === 'upi_id' ? (
          <div>
            <label htmlFor="upi-id" className="mb-1.5 block text-sm font-medium text-ink-700">
              UPI ID
            </label>
            <input
              id="upi-id"
              autoFocus
              value={upiId}
              onChange={(e) => {
                setUpiId(e.target.value)
                if (error) setError('')
              }}
              placeholder="yourname@okaxis"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-500 ${
                error ? 'border-red-400' : 'border-ink-100'
              }`}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['@okaxis', '@okhdfcbank', '@ybl', '@paytm'].map((handle) => (
                <button
                  key={handle}
                  type="button"
                  onClick={() => {
                    const local = upiId.split('@')[0] || 'demo'
                    setUpiId(`${local}${handle}`)
                    setError('')
                  }}
                  className="rounded-md border border-ink-100 bg-ink-50 px-2 py-1 text-[11px] font-medium text-ink-600 transition hover:border-amber-400 hover:text-ink-900"
                >
                  {handle}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-ink-100 bg-ink-50 p-6 text-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-900 shadow-sm">
              <QrCode size={88} strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-xs font-medium text-ink-700">petrolo.demo@upi</p>
            <p className="mt-1 text-[11px] text-ink-400">
              Demo QR preview — click confirm below to simulate UPI payment
            </p>
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
            {error}
          </p>
        )}

        <div className="flex items-center gap-2 text-[11px] text-ink-400">
          <ShieldCheck size={14} className="shrink-0 text-green-600" />
          <span>Simulated instant UPI confirmation for prototype testing</span>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            fullWidth
            disabled={processing}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            fullWidth
            icon={CheckCircle2}
            loading={processing}
            onClick={handleSubmit}
          >
            {mode === 'save' ? 'Save UPI ID' : `Pay ${formatCurrency(amount)}`}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
