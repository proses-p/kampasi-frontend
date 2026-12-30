import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { libraryApi } from '../../../services/endpoints/libraryApi'
import { LibraryToast } from '../components/LibraryToast'
import { useLibraryToast } from '../hooks/useLibraryToast'

function RejectModal({ material, onClose, onSubmit, submitting }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!reason.trim()) {
      setError('Add a short reason so the contributor knows what to fix.')
      return
    }
    setError('')
    onSubmit(reason.trim())
  }

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !submitting) onClose()
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="reject-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-rose-600">Moderation action</p>
            <h2 id="reject-title" className="mt-1 text-lg font-bold text-navy">Request a correction</h2>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Close rejection form" className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-500">{material.title}</p>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <label htmlFor="rejection_reason" className="block text-xs font-semibold text-slate-700">Reason for rejection</label>
          <textarea
            id="rejection_reason"
            autoFocus
            rows="4"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={5000}
            className={`w-full resize-y rounded-xl border px-3.5 py-3 text-sm text-navy outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10 ${error ? 'border-rose-300' : 'border-slate-200'}`}
            placeholder="Explain what needs to be changed…"
            required
          />
          {error && <p className="text-xs text-rose-600" role="alert">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={submitting} className="bg-rose-600 hover:bg-rose-700">Reject material</Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function PendingMaterialCard({ material, onApprove, onReject, onPreview, action }) {
  const courseLabel = material.course
    ? `${material.course.code} — ${material.course.name}`
    : 'Course details unavailable'

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber/10 text-amber-700">
            <FileText aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-navy">{material.title}</h2>
              <span className="rounded-full bg-amber/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-amber-800">Pending review</span>
            </div>
            <p className="mt-1 truncate text-xs font-semibold text-slate-600">{courseLabel}</p>
            {material.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{material.description}</p>}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-slate-500">
              <span><span className="font-semibold text-slate-700">University:</span> {material.university?.name ?? '—'}</span>
              {material.programme?.name && <span><span className="font-semibold text-slate-700">Programme:</span> {material.programme.name}</span>}
              <span><span className="font-semibold text-slate-700">Academic year:</span> {material.academic_year || 'Not specified'}</span>
              <span><span className="font-semibold text-slate-700">Contributor:</span> {material.uploader?.name ?? 'Unknown'}{material.uploader?.email ? ` · ${material.uploader.email}` : ''}</span>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:w-48 md:flex-col">
          <Button type="button" variant="secondary" onClick={() => onPreview(material)} loading={action === 'preview'} className="min-h-10 text-xs">
            <ArrowDownToLine aria-hidden="true" className="size-4" /> Preview / download
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" onClick={() => onApprove(material)} loading={action === 'approve'} className="min-h-10 bg-emerald text-xs">
              <Check aria-hidden="true" className="size-4" /> Approve
            </Button>
            <Button type="button" variant="secondary" onClick={() => onReject(material)} disabled={Boolean(action)} className="min-h-10 border-rose-200 text-xs text-rose-700 hover:bg-rose-50">
              <X aria-hidden="true" className="size-4" /> Reject
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}

export function AdminLibraryModerationPage() {
  const { hasRole } = useAuth()
  const [materials, setMaterials] = useState([])
  const [pageData, setPageData] = useState(null)
  const [page, setPage] = useState(1)
  const [retryCount, setRetryCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [action, setAction] = useState(null)
  const [rejectingMaterial, setRejectingMaterial] = useState(null)
  const { toast, showToast, dismissToast } = useLibraryToast()

  useEffect(() => {
    if (!hasRole('admin')) return undefined
    const controller = new AbortController()
    libraryApi.getAdminPending({ page }, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          setLoadError('')
          setPageData(response)
          setMaterials(response.data ?? [])
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.response?.data?.message ?? 'Pending materials could not be loaded.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [hasRole, page, retryCount])

  async function approve(material) {
    setAction({ id: material.id, type: 'approve' })
    try {
      const response = await libraryApi.approveMaterial(material.id)
      removeFromQueue(material.id)
      showToast(response.message ?? 'Material approved and published.')
    } catch (error) {
      showToast(error.response?.data?.message ?? 'The material could not be approved.', 'error')
    } finally {
      setAction(null)
    }
  }

  async function reject(reason) {
    if (!rejectingMaterial) return
    const material = rejectingMaterial
    setAction({ id: material.id, type: 'reject' })
    try {
      const response = await libraryApi.rejectMaterial(material.id, reason)
      removeFromQueue(material.id)
      setRejectingMaterial(null)
      showToast(response.message ?? 'Material rejected with feedback.')
    } catch (error) {
      showToast(error.response?.data?.message ?? 'The material could not be rejected.', 'error')
    } finally {
      setAction(null)
    }
  }

  async function preview(material) {
    setAction({ id: material.id, type: 'preview' })
    try {
      await libraryApi.downloadMaterial(material.id, material.file_name || material.title)
      showToast(`Download started: ${material.file_name || material.title}`)
    } catch (error) {
      showToast(error.message ?? 'The file could not be downloaded.', 'error')
    } finally {
      setAction(null)
    }
  }

  function removeFromQueue(materialId) {
    const remaining = materials.filter((item) => item.id !== materialId)
    const nextTotal = Math.max(0, (pageData?.total ?? 0) - 1)
    const nextLastPage = Math.max(1, Math.ceil(nextTotal / (pageData?.per_page ?? 15)))
    setMaterials(remaining)
    setPageData((current) => current ? {
      ...current,
      total: nextTotal,
      last_page: nextLastPage,
    } : current)
    if (page > nextLastPage || remaining.length === 0 && page > 1) {
      setLoading(true)
      setPage(Math.min(page - 1, nextLastPage))
    }
  }

  function retryPending() {
    setLoadError('')
    setLoading(true)
    setRetryCount((current) => current + 1)
  }

  if (!hasRole('admin')) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <ShieldCheck aria-hidden="true" className="mx-auto size-8 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-navy">Admin access required</h2>
        <p className="mt-1 text-sm text-slate-500">This moderation queue is only available to Kampasi administrators.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <LibraryToast toast={toast} onDismiss={dismissToast} />
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-800">
            <ShieldCheck aria-hidden="true" className="size-3.5" /> Admin workspace
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Library moderation</h1>
          <p className="mt-1 text-sm text-slate-500">Review contributions before they reach the campus library.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
          <BookOpenCheck aria-hidden="true" className="size-4 text-emerald" />
          {pageData?.total ?? materials.length} awaiting review
        </span>
      </header>

      {loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-8 text-center" role="alert">
          <p className="text-sm font-semibold text-rose-800">{loadError}</p>
          <Button type="button" variant="secondary" className="mt-4" onClick={retryPending}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <div className="space-y-3" aria-label="Loading pending submissions">
          {[1, 2, 3].map((item) => <div key={item} className="h-36 animate-pulse rounded-2xl bg-white shadow-sm" />)}
        </div>
      ) : materials.length ? (
        <>
          <div className="space-y-3">
            {materials.map((material) => (
              <PendingMaterialCard
                key={material.id}
                material={material}
                onApprove={approve}
                onReject={setRejectingMaterial}
                onPreview={preview}
                action={action?.id === material.id ? action.type : null}
              />
            ))}
          </div>
          {pageData?.last_page > 1 && (
            <nav aria-label="Moderation pagination" className="flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-500">Page {pageData.current_page} of {pageData.last_page}</p>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" disabled={page <= 1} className="min-h-10 px-3 text-xs" onClick={() => { setLoading(true); setPage((current) => current - 1) }}>
                  <ArrowLeft aria-hidden="true" className="size-3.5" /> Previous
                </Button>
                <Button type="button" variant="secondary" disabled={page >= pageData.last_page} className="min-h-10 px-3 text-xs" onClick={() => { setLoading(true); setPage((current) => current + 1) }}>
                  Next <ArrowRight aria-hidden="true" className="size-3.5" />
                </Button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald/10 text-emerald">
            <BookOpenCheck aria-hidden="true" className="size-6" />
          </span>
          <h2 className="mt-4 text-base font-bold text-navy">The review queue is clear</h2>
          <p className="mt-1 text-sm text-slate-500">New academic material submissions will appear here.</p>
        </div>
      )}

      {rejectingMaterial && (
        <RejectModal
          material={rejectingMaterial}
          onClose={() => setRejectingMaterial(null)}
          onSubmit={reject}
          submitting={action?.id === rejectingMaterial.id && action.type === 'reject'}
        />
      )}
    </div>
  )
}
