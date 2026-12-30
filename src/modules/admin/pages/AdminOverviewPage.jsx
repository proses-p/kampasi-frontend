import {
  BadgeCheck,
  Banknote,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ClipboardList,
  FileText,
  GraduationCap,
  Store,
  UsersRound,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { foodApi } from '../../../services/endpoints/foodApi'
import { paymentsApi } from '../../../services/endpoints/paymentsApi'
import { libraryApi } from '../../../services/endpoints/libraryApi'
import { contributorApi } from '../../../services/endpoints/contributorApi'
import { FreeLaunchModeCard } from '../../payments/components/FreeLaunchModeCard'

function records(payload) {
  const result = payload?.data?.data ?? payload?.data ?? payload
  return Array.isArray(result) ? result : []
}

function money(value) {
  const amount = Number(value)
  return `TSh ${Number.isFinite(amount) ? amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 }) : '0'}`
}

const initialVendorForm = {
  user_id: '',
  university_id: '',
  business_name: '',
  slug: '',
  location_on_campus: '',
  contact_phone: '',
  description: '',
}

function OperationalRejectionModal({ record, onClose, onSubmit, submitting }) {
  const [reason, setReason] = useState('')

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !submitting) onClose()
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="operational-rejection-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rose-600">Approval review</p><h2 id="operational-rejection-title" className="mt-1 text-lg font-bold text-navy">Reject submission</h2></div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Close rejection form" className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"><X className="size-5" /></button>
        </div>
        <p className="mt-3 truncate text-xs text-slate-500">{record.title}</p>
        <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); onSubmit(reason.trim()) }}>
          <label htmlFor="operational-rejection-reason" className="block text-xs font-semibold text-slate-700">Reason for rejection</label>
          <textarea id="operational-rejection-reason" required minLength={3} maxLength={5000} rows="4" value={reason} onChange={(event) => setReason(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy focus:border-emerald focus:outline-none" placeholder="Explain what needs to be corrected…" />
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Cancel</Button><Button type="submit" loading={submitting} className="bg-rose-600 hover:bg-rose-700">Reject submission</Button></div>
        </form>
      </section>
    </div>
  )
}

export function AdminOverviewPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [summary, setSummary] = useState({})
  const [commissionSummary, setCommissionSummary] = useState({})
  const [auditLogs, setAuditLogs] = useState([])
  const [payments, setPayments] = useState([])
  const [commissions, setCommissions] = useState([])
  const [vendors, setVendors] = useState([])
  const [operationalApprovals, setOperationalApprovals] = useState({ counts: {}, data: {} })
  const [rejectingApproval, setRejectingApproval] = useState(null)
  const [form, setForm] = useState(initialVendorForm)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const selectedTab = searchParams.get('tab') === 'vendors'
    ? 'vendors'
    : searchParams.get('tab') === 'payments'
      ? 'commissions'
      : searchParams.get('tab') === 'audit'
        ? 'audit'
        : searchParams.get('tab') === 'operational'
          ? 'operational'
          : 'cash'

  const changeTab = (tab) => {
    const queryTab = tab === 'commissions' ? 'payments' : tab
    setSearchParams(queryTab === 'cash' ? {} : { tab: queryTab })
  }

  const loadAdminData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [summaryResponse, paymentsResponse, vendorsResponse, commissionsResponse, approvalsResponse] = await Promise.all([
        paymentsApi.getAdminSummary(),
        paymentsApi.getAdminPayments({ per_page: 50 }),
        foodApi.getAdminVendors({ per_page: 50 }),
        paymentsApi.getAdminCommissions({ per_page: 50 }),
        contributorApi.getPendingApprovals(),
      ])
      setSummary(summaryResponse.data ?? summaryResponse)
      setAuditLogs(summaryResponse.recent_audit_logs ?? [])
      setPayments(records(paymentsResponse))
      setVendors(records(vendorsResponse))
      setCommissions(records(commissionsResponse))
      setCommissionSummary(commissionsResponse.summary ?? {})
      setOperationalApprovals(approvalsResponse ?? { counts: {}, data: {} })
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Admin overview data could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadAdminData, 0)
    return () => window.clearTimeout(timer)
  }, [loadAdminData])

  const pendingCash = useMemo(
    () => payments.filter((payment) => payment.method === 'cash' && ['pending', 'processing'].includes(payment.status)),
    [payments],
  )

  const activeOrders = Number(summary.active_service_requests ?? 0)
    + Number(summary.active_design_requests ?? 0)
    + Number(summary.active_food_orders ?? 0)
  const metrics = [
    { label: 'Registered students', value: Number(summary.total_students ?? 0).toLocaleString(), icon: UsersRound, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Gross revenue (TZS)', value: money(summary.total_gross_revenue), icon: CircleDollarSign, tint: 'bg-emerald/10 text-emerald' },
    { label: 'Platform commissions (TZS)', value: money(summary.total_commissions_earned), icon: Banknote, tint: 'bg-violet-50 text-violet-700' },
    { label: 'Pending approvals / active orders', value: `${Number(summary.pending_approvals ?? 0).toLocaleString()} / ${activeOrders.toLocaleString()}`, icon: ClipboardList, tint: 'bg-amber-50 text-amber-700' },
  ]

  async function confirmCash(payment) {
    setBusy(`payment-${payment.id}`)
    setError('')
    try {
      await paymentsApi.confirmCashPayment(payment.id)
      setNotice(`Cash payment ${payment.reference} confirmed.`)
      await loadAdminData()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Cash payment could not be confirmed.')
    } finally {
      setBusy('')
    }
  }

  async function verifyVendor(vendor) {
    setBusy(`vendor-${vendor.id}`)
    setError('')
    try {
      await foodApi.verifyVendor(vendor.id)
      setNotice(`${vendor.business_name} verified.`)
      setVendors(records(await foodApi.getAdminVendors({ per_page: 50 })))
      setOperationalApprovals(await contributorApi.getPendingApprovals())
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Vendor could not be verified.')
    } finally {
      setBusy('')
    }
  }

  async function reviewOperationalSubmission(kind, item, decision, rejectionReason = '') {
    const actionId = `${decision}-${kind}-${item.id}`
    setBusy(actionId)
    setError('')
    try {
      if (kind === 'academic_materials') {
        if (decision === 'approve') await libraryApi.approveMaterial(item.id)
        else await libraryApi.rejectMaterial(item.id, rejectionReason)
      } else if (kind === 'vendors') {
        if (decision === 'approve') await foodApi.verifyVendor(item.id)
        else await foodApi.rejectVendor(item.id, rejectionReason)
      } else if (decision === 'approve') {
        await contributorApi.approveAcademic(kind, item.id)
      } else {
        await contributorApi.rejectAcademic(kind, item.id, rejectionReason)
      }
      setRejectingApproval(null)
      setNotice(`${item.title} ${decision === 'approve' ? 'approved and published' : 'rejected'}.`)
      setOperationalApprovals(await contributorApi.getPendingApprovals())
      if (kind === 'vendors') setVendors(records(await foodApi.getAdminVendors({ per_page: 50 })))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'The submission could not be reviewed.')
    } finally {
      setBusy('')
    }
  }

  async function registerVendor(event) {
    event.preventDefault()
    setBusy('register')
    setError('')
    try {
      const payload = {
        ...form,
        slug: form.slug.trim() || form.business_name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      }
      await foodApi.registerVendor(payload)
      setForm(initialVendorForm)
      setNotice('Vendor registered and verified.')
      setVendors(records(await foodApi.getAdminVendors({ per_page: 50 })))
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'Vendor could not be registered.')
    } finally {
      setBusy('')
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" aria-label="Loading admin overview">
        <div className="h-24 animate-pulse rounded-2xl bg-white" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-white" />)}</div>
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
      </div>
    )
  }

  const tabs = [
    ['cash', 'Pending Cash Confirmations'],
    ['vendors', 'Vendor Verification'],
    ['operational', 'Pending Operational Approvals'],
    ['commissions', 'Platform Commissions'],
    ['audit', 'Recent Audit Logs'],
  ]
  const approvalGroups = operationalApprovals.data ?? {}
  const operationalItems = [
    ...(approvalGroups.academic_materials ?? []).map((item) => ({ kind: 'academic_materials', item, label: 'Material', icon: FileText })),
    ...(approvalGroups.universities ?? []).map((item) => ({ kind: 'universities', item, label: 'University', icon: Building2 })),
    ...(approvalGroups.programmes ?? []).map((item) => ({ kind: 'programmes', item, label: 'Programme', icon: GraduationCap })),
    ...(approvalGroups.courses ?? []).map((item) => ({ kind: 'courses', item, label: 'Course', icon: BookOpenCheck })),
    ...(approvalGroups.vendors ?? []).map((item) => ({ kind: 'vendors', item, label: 'Vendor', icon: Store })),
  ]

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-navy via-[#182a45] to-emerald p-5 text-white shadow-lg sm:flex-row sm:items-end sm:p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200">Platform operations</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Kampasi Admin Command Center</h2>
          <p className="mt-1 text-xs text-slate-300">A live view of platform growth, campus services and operations.</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Link to="/admin/library" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white/10 px-3 text-[11px] font-bold text-white transition hover:bg-white/20"><BookOpenCheck aria-hidden="true" className="mr-1.5 size-4" />Review Pending Materials</Link>
          <button type="button" onClick={() => changeTab('vendors')} className="inline-flex min-h-10 items-center justify-center rounded-xl bg-white/10 px-3 text-[11px] font-bold text-white transition hover:bg-white/20"><Store aria-hidden="true" className="mr-1.5 size-4" />Verify Vendors</button>
          <Link to="/admin/services" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-amber px-3 text-[11px] font-bold text-navy transition hover:bg-amber/90"><ClipboardList aria-hidden="true" className="mr-1.5 size-4" />Assign Requests</Link>
        </div>
      </header>

      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}<button type="button" onClick={() => setError('')} className="ml-3 font-bold">Dismiss</button></div>}
      {notice && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-4 py-3 text-xs text-emerald"><CheckCircle2 aria-hidden="true" className="size-4" />{notice}<button type="button" onClick={() => setNotice('')} className="ml-auto">Dismiss</button></div>}

      <FreeLaunchModeCard onNotify={(message, type) => type === 'error' ? setError(message) : setNotice(message)} />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3"><span className="text-xs font-semibold text-slate-500">{label}</span><span className={`grid size-9 place-items-center rounded-xl ${tint}`}><Icon aria-hidden="true" className="size-4" /></span></div>
            <p className="mt-4 text-xl font-extrabold tracking-tight text-navy">{value}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 sm:px-5">
          {tabs.map(([key, label]) => (
            <button type="button" key={key} onClick={() => changeTab(key)} aria-current={selectedTab === key ? 'page' : undefined} className={`shrink-0 border-b-2 px-3 py-4 text-xs font-bold ${selectedTab === key ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>
              {label}
              {key === 'cash' && pendingCash.length > 0 && <span className="ml-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-800">{pendingCash.length}</span>}
              {key === 'operational' && Number(operationalApprovals.counts?.total ?? 0) > 0 && <span className="ml-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-800">{operationalApprovals.counts.total}</span>}
            </button>
          ))}
        </div>

        {selectedTab === 'cash' && (
          <div className="divide-y divide-slate-100">
            {pendingCash.length ? pendingCash.map((payment) => (
              <article key={payment.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700"><Banknote aria-hidden="true" className="size-4" /></span>
                <div className="min-w-0 flex-1"><h3 className="text-xs font-bold text-navy">{payment.user?.name ?? 'Student'} · {money(payment.amount)}</h3><p className="mt-1 truncate text-[10px] text-slate-500">{payment.reference} · {payment.payable_type ?? 'Payment'} · {payment.created_at ? new Date(payment.created_at).toLocaleString() : ''}</p></div>
                <Button type="button" loading={busy === `payment-${payment.id}`} onClick={() => confirmCash(payment)} className="min-h-9 px-3 text-[11px]"><CheckCircle2 aria-hidden="true" className="size-3.5" />Confirm cash receipt</Button>
              </article>
            )) : <div className="p-9 text-center"><CheckCircle2 aria-hidden="true" className="mx-auto size-7 text-emerald" /><p className="mt-2 text-sm font-bold text-navy">All caught up</p><p className="mt-1 text-xs text-slate-500">No cash payments are waiting for confirmation.</p></div>}
          </div>
        )}

        {selectedTab === 'operational' && (
          <div className="divide-y divide-slate-100">
            {operationalItems.length ? operationalItems.map(({ kind, item, label, icon: Icon }) => {
              const actionKey = `${kind}-${item.id}`
              const title = item.title ?? item.business_name ?? item.name ?? item.code ?? 'Untitled submission'
              const submitter = item.uploader?.name ?? item.submitter?.name ?? item.user?.name ?? 'Contributor'
              const context = item.course?.code
                ? `${item.course.code} · ${item.university?.short_name ?? item.university?.name ?? ''}`
                : item.university?.name ?? item.programme?.name ?? item.location_on_campus ?? ''
              return (
                <article key={actionKey} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><Icon aria-hidden="true" className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-600">{label}</span><h3 className="truncate text-xs font-bold text-navy">{title}</h3></div>
                    <p className="mt-1 truncate text-[10px] text-slate-500">{submitter}{context ? ` · ${context}` : ''}{item.academic_year ? ` · ${item.academic_year}` : ''}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button type="button" disabled={Boolean(busy)} loading={busy === `approve-${kind}-${item.id}`} onClick={() => reviewOperationalSubmission(kind, { ...item, title }, 'approve')} className="min-h-9 px-3 text-[10px]"><CheckCircle2 className="size-3.5" />Approve</Button>
                    <Button type="button" variant="secondary" disabled={Boolean(busy)} onClick={() => setRejectingApproval({ kind, item: { ...item, title } })} className="min-h-9 border-rose-200 px-3 text-[10px] text-rose-700 hover:bg-rose-50">Reject</Button>
                  </div>
                </article>
              )
            }) : (
              <div className="p-10 text-center"><CheckCircle2 aria-hidden="true" className="mx-auto size-7 text-emerald" /><h3 className="mt-2 text-sm font-bold text-navy">No operational approvals pending</h3><p className="mt-1 text-xs text-slate-500">Contributor submissions will appear here for review.</p></div>
            )}
          </div>
        )}

        {selectedTab === 'vendors' && (
          <div className="grid gap-5 p-4 sm:p-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
            <div>
              <h3 className="text-sm font-bold text-navy">Campus vendors</h3><p className="mt-1 text-[10px] text-slate-500">Review verification status and onboard vendors.</p>
              {vendors.length ? <div className="mt-3 divide-y divide-slate-100">{vendors.map((vendor) => {
                const verified = Boolean(vendor.is_verified ?? vendor.verified_at)
                return (
                  <article key={vendor.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-700"><Store aria-hidden="true" className="size-4" /></span>
                    <div className="min-w-0 flex-1"><h4 className="truncate text-xs font-bold text-navy">{vendor.business_name}</h4><p className="mt-1 truncate text-[10px] text-slate-500">{vendor.user?.name ?? vendor.contact_phone ?? 'Vendor'} · {vendor.location_on_campus ?? vendor.university?.name}</p></div>
                    {verified ? <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald"><BadgeCheck aria-hidden="true" className="size-4" />Verified</span> : <Button type="button" loading={busy === `vendor-${vendor.id}`} onClick={() => verifyVendor(vendor)} className="min-h-8 px-2.5 text-[10px]">Verify</Button>}
                  </article>
                )
              })}</div> : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">No vendors have registered yet.</p>}
            </div>
            <form onSubmit={registerVendor} className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div><h3 className="text-sm font-bold text-navy">Register a vendor</h3><p className="mt-1 text-[10px] text-slate-500">The vendor account must already exist.</p></div>
              {[['user_id', 'Existing user ID', 'number'], ['university_id', 'University ID', 'number'], ['business_name', 'Business name', 'text'], ['slug', 'Store URL slug (optional)', 'text'], ['location_on_campus', 'Campus location', 'text'], ['contact_phone', 'Contact phone', 'tel']].map(([key, label, type]) => (
                <label key={key} className="block space-y-1 text-[10px] font-bold text-slate-500">{label}<input required={key !== 'slug'} type={type} min={type === 'number' ? '1' : undefined} value={form[key]} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value, ...(key === 'business_name' && !current.slug ? { slug: event.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') } : {}) }))} className="min-h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-navy" /></label>
              ))}
              <label className="block space-y-1 text-[10px] font-bold text-slate-500">Description<textarea rows="2" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-navy" /></label>
              <Button type="submit" loading={busy === 'register'} className="w-full"><Store aria-hidden="true" className="size-4" />Register &amp; verify vendor</Button>
            </form>
          </div>
        )}

        {selectedTab === 'commissions' && (
          <div className="p-4 sm:p-5">
            <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['Gross volume', commissionSummary.gross_amount],
                ['Commission earned', commissionSummary.commission_amount],
                ['Provider net', commissionSummary.provider_net_amount],
                ['Unsettled commissions', commissionSummary.unsettled_amount],
              ].map(([label, amount]) => <div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-500">{label}</p><p className="mt-2 text-sm font-extrabold text-navy">{money(amount)}</p></div>)}
            </div>
            {commissions.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-xs"><thead className="text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="px-3 py-2">Module / provider</th><th className="px-3 py-2">Gross</th><th className="px-3 py-2">Commission</th><th className="px-3 py-2">Provider net</th><th className="px-3 py-2">Settlement</th></tr></thead><tbody className="divide-y divide-slate-100">{commissions.map((entry) => <tr key={entry.id}><td className="px-3 py-3"><p className="font-bold capitalize text-navy">{entry.module?.replaceAll('_', ' ') ?? 'Platform'}</p><p className="mt-1 text-[10px] text-slate-500">{entry.provider?.name ?? entry.payment?.user?.name ?? 'No provider'}</p></td><td className="px-3 py-3 text-slate-600">{money(entry.gross_amount)}</td><td className="px-3 py-3 font-bold text-navy">{money(entry.commission_amount)}</td><td className="px-3 py-3 text-slate-600">{money(entry.provider_net_amount)}</td><td className="px-3 py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold capitalize text-slate-600">{entry.settlement_status?.replaceAll('_', ' ') ?? 'unsettled'}</span></td></tr>)}</tbody></table></div> : <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">No commission records yet.</p>}
          </div>
        )}

        {selectedTab === 'audit' && (
          <div className="divide-y divide-slate-100">
            {auditLogs.length ? auditLogs.map((log) => <article key={log.id} className="flex gap-3 px-4 py-4 sm:px-5"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-500"><Clock3 aria-hidden="true" className="size-4" /></span><div className="min-w-0 flex-1"><p className="text-xs font-bold text-navy">{log.action ?? log.event ?? log.description ?? 'Platform activity'}</p><p className="mt-1 text-[10px] text-slate-500">{log.user?.name ?? log.actor?.name ?? 'System'}{log.created_at ? ` · ${new Date(log.created_at).toLocaleString()}` : ''}</p></div></article>) : <div className="p-9 text-center"><Clock3 aria-hidden="true" className="mx-auto size-7 text-slate-300" /><p className="mt-2 text-sm font-bold text-navy">No recent audit events</p></div>}
          </div>
        )}
      </section>
      {rejectingApproval && (
        <OperationalRejectionModal
          record={rejectingApproval.item}
          submitting={busy === `reject-${rejectingApproval.kind}-${rejectingApproval.item.id}`}
          onClose={() => setRejectingApproval(null)}
          onSubmit={(reason) => reviewOperationalSubmission(rejectingApproval.kind, rejectingApproval.item, 'reject', reason)}
        />
      )}
    </div>
  )
}
