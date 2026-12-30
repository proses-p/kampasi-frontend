import { ArrowDownToLine, CheckCircle2, CircleDollarSign, Clock3, Crown, ReceiptText, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { usePaymentCheckout } from '../usePaymentCheckout'
import { paymentsApi } from '../../../services/endpoints/paymentsApi'

function records(payload) {
  const result = payload?.data?.data ?? payload?.data ?? payload
  return Array.isArray(result) ? result : []
}

function money(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? `TSh ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 2 })}` : '—'
}

function paymentTone(status) {
  if (status === 'completed') return 'bg-emerald/10 text-emerald'
  if (status === 'failed') return 'bg-rose-50 text-rose-700'
  return 'bg-amber-50 text-amber-800'
}

export function PaymentsHistoryPage() {
  const { isFreeLaunchMode } = useAuth()
  const { openCheckout } = usePaymentCheckout()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [receiptLoading, setReceiptLoading] = useState('')

  const loadPayments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setPayments(records(await paymentsApi.getMyPayments()))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Payment history could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadPayments, 0)
    return () => window.clearTimeout(timer)
  }, [loadPayments])

  async function showReceipt(payment) {
    setReceiptLoading(String(payment.id))
    setError('')
    try {
      const response = await paymentsApi.getPaymentReceipt(payment.id)
      setReceipt(response.data ?? response)
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Payment receipt could not be loaded.')
    } finally {
      setReceiptLoading('')
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald">Account</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-navy">My Payments</h2><p className="mt-1 text-sm text-slate-500">Receipts and payment status for your Kampasi services.</p></header>

      {!isFreeLaunchMode && (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy via-[#182a45] to-emerald px-5 py-6 text-white shadow-lg sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-7">
          <div className="absolute -right-10 -top-20 size-48 rounded-full border border-white/10" />
          <div className="relative flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber"><Crown aria-hidden="true" className="size-5" /></span>
            <div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-amber">Kampasi Premium</p><h3 className="mt-1 text-lg font-bold">More study resources, one membership</h3><p className="mt-1 text-xs text-slate-300">Unlock premium materials for TSh 3,000 per month.</p></div>
          </div>
          <Button type="button" onClick={() => openCheckout({ payableType: 'PremiumSubscription', payableId: null, amount: 3000, title: 'Kampasi Premium · 1 month' })} className="relative mt-5 w-full bg-amber text-navy hover:bg-amber/90 sm:mt-0 sm:w-auto"><Crown aria-hidden="true" className="size-4" /> Upgrade / renew</Button>
        </section>
      )}

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div>}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
          <div><h3 className="text-sm font-bold text-navy">Payment history</h3><p className="mt-1 text-[10px] text-slate-500">Your latest transactions and receipts.</p></div>
          <span className="grid size-9 place-items-center rounded-xl bg-slate-50 text-slate-500"><ReceiptText aria-hidden="true" className="size-4" /></span>
        </div>
        {loading ? <div className="space-y-3 p-5" aria-label="Loading payments">{[1, 2, 3].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
          : payments.length ? <div className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <article key={payment.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${payment.status === 'completed' ? 'bg-emerald/10 text-emerald' : payment.status === 'failed' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'}`}>
                  {payment.status === 'completed' ? <CheckCircle2 aria-hidden="true" className="size-5" /> : <Clock3 aria-hidden="true" className="size-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h4 className="truncate text-xs font-bold text-navy">{payment.description ?? payment.payable_type?.replace('Request', ' request') ?? 'Kampasi payment'}</h4><span className={`rounded-full px-2 py-1 text-[9px] font-bold capitalize ${paymentTone(payment.status)}`}>{payment.status}</span></div>
                  <p className="mt-1 truncate text-[10px] text-slate-500">{payment.reference} · {payment.method?.replaceAll('_', ' ')}{payment.provider ? ` · ${payment.provider}` : ''}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{payment.created_at ? new Date(payment.created_at).toLocaleString() : ''}</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <p className="text-sm font-extrabold text-navy">{money(payment.amount)}</p>
                  <button type="button" disabled={receiptLoading === String(payment.id)} onClick={() => showReceipt(payment)} className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald hover:text-teal-700 disabled:opacity-50"><ArrowDownToLine aria-hidden="true" className="size-3.5" /> {receiptLoading === String(payment.id) ? 'Loading…' : 'View receipt'}</button>
                </div>
              </article>
            ))}
          </div>
            : <div className="p-10 text-center"><CircleDollarSign aria-hidden="true" className="mx-auto size-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No payments yet</p><p className="mt-1 text-xs text-slate-500">Completed and pending payments will appear here.</p></div>}
      </section>
      {receipt && <div className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setReceipt(null) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="receipt-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
          <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-wider text-emerald">Kampasi payment</p><h3 id="receipt-title" className="mt-1 text-lg font-bold text-navy">Payment receipt</h3></div><button type="button" aria-label="Close receipt" onClick={() => setReceipt(null)} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"><X aria-hidden="true" className="size-5" /></button></div>
          <p className="mt-5 text-3xl font-extrabold text-navy">{money(receipt.amount)}</p>
          <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
            {[['Reference', receipt.reference], ['Status', receipt.status], ['Method', receipt.method?.replaceAll('_', ' ')], ['Provider', receipt.provider], ['Date', receipt.created_at ? new Date(receipt.created_at).toLocaleString() : '']].filter(([, value]) => value).map(([label, value]) => <div key={label} className="flex justify-between gap-4"><dt className="text-slate-500">{label}</dt><dd className="text-right font-semibold capitalize text-slate-700">{value}</dd></div>)}
          </dl>
          <Button type="button" onClick={() => setReceipt(null)} className="mt-5 w-full">Close receipt</Button>
        </section>
      </div>}
    </div>
  )
}
