import {
  ArrowDownToLine,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  MessageSquareText,
  Send,
  UserRound,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../ui/Button'
import { RequestStatusBadge } from './RequestStatusBadge'
import { ServiceTimelineTracker } from './ServiceTimelineTracker'
import { usePaymentCheckout } from '../../modules/payments/usePaymentCheckout'
import { ReviewModal } from '../../modules/payments/components/ReviewModal'

function money(value) {
  const amount = Number(value)
  return Number.isFinite(amount)
    ? `TSh ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 })}`
    : 'Price pending'
}

function RevisionModal({ onClose, onSubmit, submitting }) {
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!feedback.trim()) {
      setError('Describe the changes you would like.')
      return
    }
    setError('')
    onSubmit(feedback.trim())
  }

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="revision-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">Request a revision</p>
        <h2 id="revision-title" className="mt-1 text-lg font-bold text-navy">What should be updated?</h2>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label htmlFor="revision-feedback" className="block text-xs font-semibold text-slate-700">Revision notes</label>
          <textarea id="revision-feedback" value={feedback} onChange={(event) => setFeedback(event.target.value)} rows={4} maxLength={10000} required className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm text-navy focus:border-emerald focus:outline-none focus:ring-4 focus:ring-emerald/10" placeholder="Be specific about the changes you need…" />
          {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={submitting}><Send aria-hidden="true" className="size-4" /> Send request</Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function FileRow({ file, type, onDownload }) {
  const isDeliverable = type === 'deliverables'
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-slate-500"><FileText aria-hidden="true" className="size-4" /></span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-navy">{file.file_name ?? 'Attached file'}</p>
          <p className="mt-1 text-[10px] text-slate-500">
            {isDeliverable ? `Version ${file.version ?? 1}` : 'Student attachment'}
            {file.notes ? ` · ${file.notes}` : ''}
          </p>
        </div>
      </div>
      <Button type="button" variant="secondary" onClick={() => onDownload(type, file)} className="min-h-9 shrink-0 px-3 text-[11px]">
        <ArrowDownToLine aria-hidden="true" className="size-3.5" /> Download
      </Button>
    </li>
  )
}

export function ServiceRequestDetail({ api, kind }) {
  const { id } = useParams()
  const { openCheckout } = usePaymentCheckout()
  const isStudio = kind === 'studio'
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [action, setAction] = useState('')
  const [notice, setNotice] = useState('')
  const [revisionOpen, setRevisionOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const title = isStudio ? 'Design order' : 'Academic service request'
  const collectionPath = isStudio ? '/studio' : '/assistance'
  const apiType = isStudio ? 'DesignRequest' : 'ServiceRequest'

  const loadRequest = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await api.getRequestDetails(id)
      setRequest(response.data)
    } catch (error) {
      setLoadError(error.response?.data?.message ?? 'This request could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [api, id])

  useEffect(() => {
    let active = true
    api.getRequestDetails(id)
      .then((response) => {
        if (active) {
          setRequest(response.data)
          setLoadError('')
        }
      })
      .catch((error) => {
        if (active) setLoadError(error.response?.data?.message ?? 'This request could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [api, id])

  const quotations = useMemo(() => request?.quotations ?? [], [request?.quotations])
  const pendingQuotation = useMemo(
    () => [...quotations].reverse().find((quotation) => quotation.status === 'pending'),
    [quotations],
  )
  const latestQuotation = pendingQuotation ?? [...quotations].reverse()[0] ?? request?.latest_quotation ?? request?.latestQuotation
  const revisionsUsed = Number(request?.revisions_used ?? request?.revisionsUsed ?? 0)
  const revisionLimit = Number(request?.service?.max_revisions ?? 0)
  const canRequestRevision = request?.status === 'delivered'
    && (!isStudio || revisionsUsed < revisionLimit)

  async function respondToQuotation(status) {
    if (!latestQuotation?.id) return
    setAction(status)
    setNotice('')
    try {
      const response = await api.respondToQuotation(latestQuotation.id, status)
      setNotice(response.message ?? `Quotation ${status}.`)
      await loadRequest()
    } catch (error) {
      setNotice(error.response?.data?.message ?? 'Your quotation response could not be saved.')
    } finally {
      setAction('')
    }
  }

  async function requestRevision(feedback) {
    setAction('revision')
    try {
      const response = await api.requestRevision(id, feedback)
      setRevisionOpen(false)
      setNotice(response.message ?? 'Revision requested.')
      await loadRequest()
    } catch (error) {
      setNotice(error.response?.data?.message ?? 'Your revision request could not be submitted.')
    } finally {
      setAction('')
    }
  }

  async function completeRequest() {
    setAction('complete')
    try {
      const response = await api.completeRequest(id)
      setNotice(response.message ?? 'Request completed.')
      await loadRequest()
      setReviewOpen(true)
    } catch (error) {
      setNotice(error.response?.data?.message ?? 'The request could not be completed.')
    } finally {
      setAction('')
    }
  }

  async function download(type, file) {
    setAction(`file-${type}-${file.id}`)
    try {
      const result = await api.downloadFile(type, file.id, file.file_name)
      setNotice(`Download started: ${result.fileName}`)
    } catch (error) {
      setNotice(error.response?.data?.message ?? error.message ?? 'The file could not be downloaded.')
    } finally {
      setAction('')
    }
  }

  if (loading || (request && String(request.id) !== String(id))) {
    return <div className="space-y-4" aria-label={`Loading ${title.toLowerCase()}`}><div className="h-28 animate-pulse rounded-2xl bg-white" /><div className="h-72 animate-pulse rounded-2xl bg-white" /></div>
  }

  if (loadError || !request) {
    return (
      <section className="rounded-2xl border border-rose-200 bg-white p-7 text-center" role="alert">
        <p className="text-sm font-semibold text-rose-700">{loadError || 'Request not found.'}</p>
        <Link to={collectionPath} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald"><ArrowLeft aria-hidden="true" className="size-4" /> Back to requests</Link>
      </section>
    )
  }

  const attachments = request.attachments ?? []
  const deliverables = request.deliverables ?? []
  const providerName = isStudio
    ? request.assigned_designer?.user?.name
    : request.assigned_expert?.user?.name

  return (
    <div className="space-y-5">
      <Link to={collectionPath} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-emerald">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to {isStudio ? 'design orders' : 'my requests'}
      </Link>
      {notice && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-4 py-3 text-xs text-emerald"><CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />{notice}<button type="button" onClick={() => setNotice('')} className="ml-auto">Dismiss</button></div>}

      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald">{request.reference_code}</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-navy sm:text-2xl">{request.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{request.service?.name ?? title}</p>
          </div>
          <RequestStatusBadge status={request.status} />
        </div>
        <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
          <div className="flex items-center gap-2 text-xs text-slate-600"><UserRound aria-hidden="true" className="size-4 text-slate-400" />{providerName ?? 'Awaiting provider assignment'}</div>
          <div className="flex items-center gap-2 text-xs text-slate-600"><CalendarDays aria-hidden="true" className="size-4 text-slate-400" />Deadline: {request.deadline ? new Date(request.deadline).toLocaleDateString() : 'Not set'}</div>
          {isStudio && <div className="flex items-center gap-2 text-xs font-semibold text-slate-600"><BadgeCheck aria-hidden="true" className="size-4 text-emerald" />Revisions used: {revisionsUsed} / {revisionLimit || '—'}</div>}
        </div>
      </header>

      <ServiceTimelineTracker status={request.status} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-bold text-navy">{isStudio ? 'Design brief' : 'Instructions'}</h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{isStudio ? request.design_brief : request.instructions}</p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-navy">Attachments</h3>
              <span className="text-[10px] font-semibold text-slate-400">{attachments.length} file{attachments.length === 1 ? '' : 's'}</span>
            </div>
            {attachments.length ? (
              <ul className="mt-3 space-y-2">{attachments.map((file) => <FileRow key={file.id} file={file} type="attachments" onDownload={download} />)}</ul>
            ) : <p className="mt-3 text-xs text-slate-500">No files were attached to this request.</p>}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-navy">Deliverables</h3>
              <span className="text-[10px] font-semibold text-slate-400">{deliverables.length} file{deliverables.length === 1 ? '' : 's'}</span>
            </div>
            {deliverables.length ? (
              <ul className="mt-3 space-y-2">{deliverables.map((file) => <FileRow key={file.id} file={file} type="deliverables" onDownload={download} />)}</ul>
            ) : <p className="mt-3 text-xs text-slate-500">Your provider’s completed files will appear here.</p>}
          </section>
        </div>

        <aside className="space-y-4">
          {request.status === 'quoted' && latestQuotation && latestQuotation.status === 'pending' && (
            <section className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2"><MessageSquareText aria-hidden="true" className="size-4 text-violet-700" /><h3 className="text-sm font-bold text-navy">Provider quotation</h3></div>
              <p className="mt-4 text-2xl font-extrabold text-navy">{money(latestQuotation.amount)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Clock3 aria-hidden="true" className="size-3.5" />Estimated {latestQuotation.estimated_days} days</p>
              {latestQuotation.notes && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">{latestQuotation.notes}</p>}
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button type="button" loading={action === 'accepted'} onClick={() => respondToQuotation('accepted')} className="min-h-10 px-2 text-xs">Accept quotation</Button>
                <Button type="button" variant="secondary" loading={action === 'rejected'} onClick={() => respondToQuotation('rejected')} className="min-h-10 px-2 text-xs">Reject</Button>
              </div>
            </section>
          )}

          {request.status === 'accepted' && (
            <section className="rounded-2xl border border-emerald/20 bg-emerald/[0.04] p-5">
              <div className="flex items-center gap-2 text-emerald"><CreditCard aria-hidden="true" className="size-4" /><h3 className="text-sm font-bold">Ready for payment</h3></div>
              <p className="mt-2 text-xs leading-5 text-slate-600">Your quotation is accepted. Complete payment to move the request into production.</p>
              <Button type="button" onClick={() => openCheckout({
                payableType: apiType,
                payableId: request.id,
                amount: latestQuotation?.amount ?? request.amount ?? 0,
                title: `${isStudio ? 'Design' : 'Academic service'} · ${request.reference_code ?? request.title}`,
                onCompleted: loadRequest,
              })} className="mt-4 w-full">
                <CreditCard aria-hidden="true" className="size-4" /> Proceed to Payment
              </Button>
            </section>
          )}

          {request.status === 'delivered' && (
            <section className="rounded-2xl border border-amber/25 bg-amber/[0.06] p-5">
              <div className="flex items-center gap-2"><CheckCircle2 aria-hidden="true" className="size-4 text-amber-700" /><h3 className="text-sm font-bold text-navy">Review your delivery</h3></div>
              <p className="mt-2 text-xs leading-5 text-slate-600">Approve the work when you’re satisfied, or request a revision with clear feedback.</p>
              {isStudio && <p className="mt-2 text-[10px] font-semibold text-slate-500">Revisions used: {revisionsUsed} / {revisionLimit || '—'}</p>}
              <div className="mt-4 space-y-2">
                {canRequestRevision && <Button type="button" variant="secondary" onClick={() => setRevisionOpen(true)} className="w-full text-xs">Request revision</Button>}
                <Button type="button" loading={action === 'complete'} onClick={completeRequest} className="w-full text-xs">Approve &amp; Complete</Button>
              </div>
            </section>
          )}
        </aside>
      </div>

      {revisionOpen && <RevisionModal onClose={() => setRevisionOpen(false)} onSubmit={requestRevision} submitting={action === 'revision'} />}
      {reviewOpen && <ReviewModal reviewableType={apiType} reviewableId={request.id} onClose={() => setReviewOpen(false)} />}
    </div>
  )
}
