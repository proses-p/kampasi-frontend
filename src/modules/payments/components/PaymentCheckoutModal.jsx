import {
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Smartphone,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { Button } from '../../../components/ui/Button'
import { paymentsApi } from '../../../services/endpoints/paymentsApi'

const networks = [
  { value: 'mpesa', label: 'M-Pesa' },
  { value: 'tigopesa', label: 'Tigo Pesa' },
  { value: 'airtelmoney', label: 'Airtel Money' },
  { value: 'halopesa', label: 'Halopesa' },
]

function formatAmount(value) {
  const amount = Number(value)
  return `TSh ${Number.isFinite(amount) ? amount.toLocaleString('en-TZ', { maximumFractionDigits: 2 }) : '—'}`
}

function firstValidationError(errors) {
  return Object.values(errors ?? {}).flat()[0] ?? ''
}

export function PaymentCheckoutModal({
  payableType,
  payableId = null,
  amount,
  title,
  defaultMethod = 'mobile_money',
  onClose,
  onCompleted,
}) {
  const { user } = useAuth()
  const [method, setMethod] = useState(defaultMethod)
  const [provider, setProvider] = useState('mpesa')
  const [phoneNumber, setPhoneNumber] = useState(user?.phone ?? '')
  const [payment, setPayment] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function initiate(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await paymentsApi.initiatePayment({
        payable_type: payableType,
        payable_id: payableId,
        method,
        ...(method === 'mobile_money' ? { provider, phone_number: phoneNumber.trim() } : {}),
      })
      setPayment(response.data)
    } catch (requestError) {
      setError(
        firstValidationError(requestError.response?.data?.errors)
          || requestError.response?.data?.message
          || 'Payment could not be initiated. Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function simulate() {
    if (!payment?.id) return
    setBusy(true)
    setError('')
    try {
      const response = await paymentsApi.simulateSuccess(payment.id)
      setPayment(response.data)
      try {
        await onCompleted?.(response.data)
      } catch {
        setError('Payment completed, but the latest account details could not be refreshed.')
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'The sandbox confirmation could not be completed.')
    } finally {
      setBusy(false)
    }
  }

  const paid = payment?.status === 'completed'

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-navy/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !busy) onClose()
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[26px] bg-white p-5 shadow-2xl sm:p-7">
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-emerald/10 text-emerald"><CreditCard aria-hidden="true" className="size-5" /></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">{payment ? 'Payment initiated' : 'Secure checkout'}</p>
              <h2 id="checkout-title" className="mt-1 text-lg font-bold text-navy">{payment ? 'Payment status' : title || 'Complete your payment'}</h2>
            </div>
          </div>
          <button type="button" aria-label="Close payment checkout" disabled={busy} onClick={onClose} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 disabled:opacity-50"><X aria-hidden="true" className="size-5" /></button>
        </header>

        {payment ? (
          <div className="mt-6">
            <div className={`rounded-2xl border p-4 ${paid ? 'border-emerald/20 bg-emerald/[0.05]' : 'border-amber/25 bg-amber/[0.06]'}`}>
              <div className="flex items-center gap-2">
                {paid ? <CheckCircle2 aria-hidden="true" className="size-5 text-emerald" /> : <Smartphone aria-hidden="true" className="size-5 text-amber-700" />}
                <p className={`text-sm font-bold ${paid ? 'text-emerald' : 'text-amber-800'}`}>{paid ? 'Payment completed' : 'Payment initiated'}</p>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-navy">{formatAmount(payment.amount)}</p>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xs">
                <dt className="text-slate-500">Reference</dt><dd className="text-right font-bold text-navy">{payment.reference}</dd>
                <dt className="text-slate-500">Method</dt><dd className="text-right font-semibold capitalize text-slate-700">{payment.method?.replaceAll('_', ' ')}</dd>
                <dt className="text-slate-500">Status</dt><dd className="text-right font-semibold capitalize text-slate-700">{payment.status?.replaceAll('_', ' ')}</dd>
              </dl>
              {!paid && payment.method === 'cash' && <p className="mt-4 text-xs leading-5 text-slate-600">Cash payments remain pending until an administrator confirms receipt.</p>}
              {!paid && payment.method === 'mobile_money' && <p className="mt-4 text-xs leading-5 text-slate-600">Approve the USSD prompt sent to {payment.phone_number || phoneNumber} to complete this payment.</p>}
            </div>
            {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2.5 text-xs text-rose-700">{error}</p>}
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              {!paid && payment.method === 'mobile_money' && import.meta.env.DEV && (
                <Button type="button" loading={busy} onClick={simulate} className="w-full sm:w-auto">
                  <CircleDollarSign aria-hidden="true" className="size-4" /> Simulate Mobile Money Confirmation (Dev Test)
                </Button>
              )}
              <Button type="button" variant={paid ? 'primary' : 'secondary'} disabled={busy} onClick={onClose} className="w-full sm:w-auto">
                {paid ? 'Done' : 'Close'}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={initiate} className="mt-5 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">You are paying for</p>
              <p className="mt-1 text-sm font-bold text-navy">{title || 'Kampasi service'}</p>
              <p className="mt-2 text-2xl font-extrabold text-navy">{formatAmount(amount)}</p>
              {payableId && <p className="mt-1 text-[10px] text-slate-400">Request #{payableId}</p>}
            </div>

            <fieldset>
              <legend className="text-xs font-bold text-slate-700">Choose payment method</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={method === 'mobile_money'} onClick={() => setMethod('mobile_money')} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border text-xs font-semibold ${method === 'mobile_money' ? 'border-emerald bg-emerald/5 text-emerald' : 'border-slate-200 text-slate-600'}`}><Smartphone aria-hidden="true" className="size-4" /> Mobile Money</button>
                <button type="button" aria-pressed={method === 'cash'} onClick={() => setMethod('cash')} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border text-xs font-semibold ${method === 'cash' ? 'border-emerald bg-emerald/5 text-emerald' : 'border-slate-200 text-slate-600'}`}><CircleDollarSign aria-hidden="true" className="size-4" /> Cash</button>
              </div>
            </fieldset>

            {method === 'mobile_money' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Mobile network</span>
                  <select value={provider} onChange={(event) => setProvider(event.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy">
                    {networks.map((network) => <option value={network.value} key={network.value}>{network.label}</option>)}
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Mobile money number</span>
                  <input type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} required maxLength={30} autoComplete="tel" placeholder="07XX XXX XXX" className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" />
                </label>
              </div>
            ) : (
              <p className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-800">Cash payments will remain pending until a Kampasi administrator confirms the receipt.</p>
            )}
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2.5 text-xs text-rose-700">{error}</p>}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button>
              <Button type="submit" loading={busy}><CreditCard aria-hidden="true" className="size-4" /> Initiate payment</Button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
