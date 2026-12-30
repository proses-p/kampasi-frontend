import {
  ArrowDownToLine,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileUp,
  Send,
  UserRound,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { RequestStatusBadge } from '../../../components/shared/RequestStatusBadge'
import { useAuth } from '../../../hooks/useAuth'
import { assistanceApi } from '../../../services/endpoints/assistanceApi'
import { studioApi } from '../../../services/endpoints/studioApi'

function WorkRequestCard({ item, onChanged, onMessage }) {
  const { request, kind } = item
  const isStudio = kind === 'studio'
  const api = isStudio ? studioApi : assistanceApi
  const [detail, setDetail] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [action, setAction] = useState('')
  const [quote, setQuote] = useState({ amount: '', estimated_days: '', notes: '' })
  const [file, setFile] = useState(null)
  const [notes, setNotes] = useState('')
  const canQuote = ['assigned', 'quoted'].includes(request.status)
    && request.latest_quotation?.status !== 'pending'
  const canStart = request.status === 'accepted'
  const canDeliver = ['in_progress', 'revision_requested'].includes(request.status)

  async function toggleDetails() {
    if (expanded) {
      setExpanded(false)
      return
    }
    if (!detail) {
      setLoadingDetail(true)
      try {
        const response = await api.getRequestDetails(request.id)
        setDetail(response.data)
      } catch (error) {
        onMessage(error.response?.data?.message ?? 'Request details could not be loaded.', 'error')
      } finally {
        setLoadingDetail(false)
      }
    }
    setExpanded(true)
  }

  async function submitQuote(event) {
    event.preventDefault()
    setAction('quote')
    try {
      const response = await api.submitQuotation(request.id, quote)
      onMessage(response.message ?? 'Quotation submitted.')
      onChanged()
    } catch (error) {
      onMessage(error.response?.data?.message ?? 'Quotation could not be submitted.', 'error')
    } finally {
      setAction('')
    }
  }

  async function startWork() {
    setAction('start')
    try {
      const response = await api.startWork(request.id)
      onMessage(response.message ?? 'Work started.')
      onChanged()
    } catch (error) {
      onMessage(error.response?.data?.message ?? 'Work could not be started.', 'error')
    } finally {
      setAction('')
    }
  }

  async function uploadFile(event) {
    event.preventDefault()
    if (!file) return
    const formData = new FormData()
    formData.set('file', file)
    if (notes.trim()) formData.set('notes', notes.trim())
    setAction('upload')
    try {
      const response = await api.uploadDeliverable(request.id, formData)
      setFile(null)
      setNotes('')
      setDetail(null)
      onMessage(response.message ?? 'Deliverable uploaded.')
      onChanged()
    } catch (error) {
      onMessage(error.response?.data?.message ?? 'The deliverable could not be uploaded.', 'error')
    } finally {
      setAction('')
    }
  }

  async function downloadAttachment(attachment) {
    setAction(`file-${attachment.id}`)
    try {
      const result = await api.downloadFile('attachments', attachment.id, attachment.file_name)
      onMessage(`Download started: ${result.fileName}`)
    } catch (error) {
      onMessage(error.response?.data?.message ?? error.message ?? 'The file could not be downloaded.', 'error')
    } finally {
      setAction('')
    }
  }

  const detailAttachments = detail?.attachments ?? []

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wide text-emerald">{request.reference_code}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold uppercase text-slate-600">{isStudio ? 'Creative Studio' : 'Academic Assistance'}</span>
            <RequestStatusBadge status={request.status} />
          </div>
          <h2 className="mt-2 text-sm font-bold text-navy">{request.title}</h2>
          <p className="mt-1 text-xs text-slate-500">{request.service?.name} · {request.university?.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><UserRound aria-hidden="true" className="size-3.5" />{request.student?.name ?? 'Student'}</p>
        </div>
        <Button type="button" variant="secondary" onClick={toggleDetails} loading={loadingDetail} className="min-h-9 shrink-0 px-3 text-xs">
          {expanded ? 'Hide details' : 'View request'}
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        {canQuote && (
          <form onSubmit={submitQuote} className="grid w-full gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_2fr_auto]">
            <label className="space-y-1 text-[10px] font-semibold text-slate-600">Amount (TSh)
              <input aria-label="Quotation amount in TSh" type="number" min="1" step="1" required value={quote.amount} onChange={(event) => setQuote((current) => ({ ...current, amount: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy" />
            </label>
            <label className="space-y-1 text-[10px] font-semibold text-slate-600">Estimated days
              <input aria-label="Estimated days" type="number" min="1" max="65535" required value={quote.estimated_days} onChange={(event) => setQuote((current) => ({ ...current, estimated_days: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy" />
            </label>
            <label className="space-y-1 text-[10px] font-semibold text-slate-600">Notes
              <input aria-label="Quotation notes" value={quote.notes} onChange={(event) => setQuote((current) => ({ ...current, notes: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy" />
            </label>
            <Button type="submit" loading={action === 'quote'} className="self-end min-h-10 px-3 text-xs"><Send aria-hidden="true" className="size-3.5" /> Quote</Button>
          </form>
        )}
        {canStart && <Button type="button" loading={action === 'start'} onClick={startWork} className="min-h-10 text-xs"><CheckCircle2 aria-hidden="true" className="size-4" /> Start work</Button>}
        {canDeliver && (
          <form onSubmit={uploadFile} className="grid w-full gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <label className="space-y-1 text-[10px] font-semibold text-slate-600">Completed file
              <input type="file" required onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px]" />
            </label>
            <label className="space-y-1 text-[10px] font-semibold text-slate-600">Notes
              <input value={notes} onChange={(event) => setNotes(event.target.value)} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy" />
            </label>
            <Button type="submit" loading={action === 'upload'} disabled={!file} className="self-end min-h-10 px-3 text-xs"><FileUp aria-hidden="true" className="size-3.5" /> Upload</Button>
          </form>
        )}
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <p className="whitespace-pre-wrap text-xs leading-5 text-slate-600">{isStudio ? detail?.design_brief : detail?.instructions}</p>
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500"><Clock3 aria-hidden="true" className="size-3.5" />Deadline: {detail?.deadline ? new Date(detail.deadline).toLocaleDateString() : 'Not specified'}</div>
          <h3 className="text-xs font-bold text-navy">Student attachments</h3>
          {detailAttachments.length ? (
            <ul className="space-y-2">
              {detailAttachments.map((attachment) => (
                <li key={attachment.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2">
                  <span className="min-w-0 truncate text-xs text-slate-700">{attachment.file_name}</span>
                  <Button type="button" variant="secondary" loading={action === `file-${attachment.id}`} onClick={() => downloadAttachment(attachment)} className="min-h-8 px-2 text-[10px]"><ArrowDownToLine aria-hidden="true" className="size-3" /> Download</Button>
                </li>
              ))}
            </ul>
          ) : <p className="text-xs text-slate-500">No attachments on this request.</p>}
        </div>
      )}
    </article>
  )
}

export function ProviderWorkspacePage() {
  const { hasRole } = useAuth()
  const isExpert = hasRole('academic_expert')
  const isDesigner = hasRole('designer')
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState([])
  const [notice, setNotice] = useState(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!isExpert && !isDesigner) return undefined
    let active = true
    const loadAssignments = async () => {
      const [expertResult, designerResult] = await Promise.all([
        isExpert ? assistanceApi.getExpertAssignments().then((data) => ({ data })).catch((error) => ({ error })) : Promise.resolve(null),
        isDesigner ? studioApi.getDesignerAssignments().then((data) => ({ data })).catch((error) => ({ error })) : Promise.resolve(null),
      ])
      if (!active) return
      const nextItems = []
      const nextErrors = []
      if (expertResult?.data) nextItems.push(...(expertResult.data.data ?? []).map((request) => ({ request, kind: 'assistance' })))
      if (designerResult?.data) nextItems.push(...(designerResult.data.data ?? []).map((request) => ({ request, kind: 'studio' })))
      if (expertResult?.error) nextErrors.push(expertResult.error.response?.data?.message ?? 'Academic assignments could not be loaded.')
      if (designerResult?.error) nextErrors.push(designerResult.error.response?.data?.message ?? 'Design assignments could not be loaded.')
      setItems(nextItems)
      setErrors(nextErrors)
      setLoading(false)
    }
    loadAssignments()
    return () => { active = false }
  }, [isExpert, isDesigner, refresh])

  function showMessage(message, type = 'success') {
    setNotice({ message, type })
  }

  function refreshItems() {
    setLoading(true)
    setRefresh((value) => value + 1)
  }

  const visibleItems = items.filter((item) => filter === 'all' || item.kind === filter)

  if (!isExpert && !isDesigner) {
    return <section className="rounded-2xl border border-rose-200 bg-white p-7 text-center"><BriefcaseBusiness aria-hidden="true" className="mx-auto size-8 text-rose-500" /><h2 className="mt-3 text-lg font-bold text-navy">Provider access required</h2><p className="mt-1 text-sm text-slate-500">This workspace is available to verified academic experts and designers.</p></section>
  }

  return (
    <div className="space-y-5">
      {notice && <p role="status" className={`rounded-xl px-4 py-3 text-xs ${notice.type === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-emerald/5 text-emerald'}`}>{notice.message}</p>}
      <header><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">Provider workspace</p><h2 className="mt-2 text-2xl font-bold text-navy">Your assignments</h2><p className="mt-1 text-sm text-slate-500">Quote accepted work, manage active requests and deliver completed files.</p></header>
      {(isExpert && isDesigner) && (
        <div className="flex gap-2" role="tablist" aria-label="Filter assignments">
          {[['all', 'All work'], ['assistance', 'Academic'], ['studio', 'Creative']].map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => setFilter(value)} className={`rounded-full px-3 py-2 text-xs font-semibold ${filter === value ? 'bg-navy text-white' : 'bg-white text-slate-600'}`}>{label}</button>)}
        </div>
      )}
      {errors.map((error) => <p key={error} role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>)}
      {loading ? (
        [1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-white" />)
      ) : visibleItems.length ? (
        <div className="space-y-3">{visibleItems.map((item) => <WorkRequestCard key={`${item.kind}-${item.request.id}`} item={item} onChanged={refreshItems} onMessage={showMessage} />)}</div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center"><BriefcaseBusiness aria-hidden="true" className="mx-auto size-7 text-slate-400" /><h3 className="mt-3 text-sm font-bold text-navy">No assignments to show</h3><p className="mt-1 text-xs text-slate-500">New work will appear here when assigned to your account.</p></div>
      )}
    </div>
  )
}
