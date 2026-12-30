import {
  ArrowUpRight,
  BookOpenCheck,
  Brush,
  CalendarDays,
  CheckCircle2,
  FileText,
  Palette,
  Plus,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { assistanceApi } from '../../services/endpoints/assistanceApi'
import { libraryApi } from '../../services/endpoints/libraryApi'
import { studioApi } from '../../services/endpoints/studioApi'
import { RequestStatusBadge } from './RequestStatusBadge'

const fileRules = {
  assistance: {
    accept: '.pdf,.doc,.docx,.xls,.xlsx,.sav,.zip',
    extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'sav', 'zip'],
    hint: 'PDF, DOC, DOCX, XLS, XLSX, SAV or ZIP · Up to 25 MB per file',
  },
  studio: {
    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.svg,.zip',
    extensions: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'svg', 'zip'],
    hint: 'PDF, DOC, DOCX, JPG, PNG, SVG or ZIP · Up to 25 MB per file',
  },
}

function money(value) {
  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0
    ? `TSh ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 })}`
    : 'Price quoted after review'
}

function firstError(errors) {
  return Object.values(errors)[0]?.[0] ?? ''
}

function SubmitRequestModal({ kind, services, universityId, onClose, onSubmitted }) {
  const isStudio = kind === 'studio'
  const rules = fileRules[kind]
  const [values, setValues] = useState({
    service_id: '',
    title: '',
    details: '',
    brand_colors: '',
    dimensions_or_format: '',
    deadline: '',
  })
  const [selectedUniversityId, setSelectedUniversityId] = useState(universityId ?? '')
  const [universities, setUniversities] = useState([])
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loadingUniversities, setLoadingUniversities] = useState(!universityId)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (selectedUniversityId) return undefined
    let active = true
    libraryApi.getUniversities()
      .then((response) => {
        if (active) setUniversities(response.data ?? [])
      })
      .catch(() => {
        if (active) setFormError('University options could not be loaded. Please try again.')
      })
      .finally(() => {
        if (active) setLoadingUniversities(false)
      })
    return () => { active = false }
  }, [selectedUniversityId])

  function chooseFiles(incoming) {
    const newFiles = Array.from(incoming ?? [])
    const invalid = newFiles.find((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase()
      return !rules.extensions.includes(extension) || file.size > 25 * 1024 * 1024
    })
    if (invalid) {
      setFormError(`${invalid.name} is not an allowed file type or is larger than 25 MB.`)
      return
    }

    setFiles((current) => [...current, ...newFiles])
    setFormError('')
  }

  function removeFile(index) {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
  }

  async function submit(event) {
    event.preventDefault()
    setFormError('')
    setErrors({})

    if (!selectedUniversityId) {
      setFormError('Choose a university in your profile or select one here.')
      return
    }

    const formData = new FormData()
    formData.set('university_id', selectedUniversityId)
    formData.set('service_id', values.service_id)
    formData.set('title', values.title.trim())
    if (isStudio) {
      const brief = [
        values.details.trim(),
        values.brand_colors.trim() ? `Brand colors: ${values.brand_colors.trim()}` : '',
        values.dimensions_or_format.trim() ? `Dimensions / format: ${values.dimensions_or_format.trim()}` : '',
      ].filter(Boolean).join('\n\n')
      formData.set('design_brief', brief)
    } else {
      formData.set('instructions', values.details.trim())
    }
    if (values.deadline) formData.set('deadline', `${values.deadline} 23:59:59`)
    files.forEach((file) => formData.append('attachments[]', file))

    setSubmitting(true)
    try {
      const response = await (isStudio ? studioApi : assistanceApi).submitRequest(formData)
      onSubmitted(response)
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {})
        setFormError(firstError(error.response.data.errors ?? {}) || 'Check the highlighted fields.')
      } else {
        setFormError(error.response?.data?.message ?? 'Your request could not be submitted. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDeadline = tomorrow.toISOString().slice(0, 10)

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-navy/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !submitting) onClose()
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="request-modal-title" className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-[26px] bg-white shadow-2xl sm:rounded-[26px]">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">New {isStudio ? 'design brief' : 'service request'}</p>
            <h2 id="request-modal-title" className="mt-1 text-lg font-bold text-navy">
              Tell us what you need
            </h2>
          </div>
          <button type="button" aria-label="Close request form" onClick={onClose} disabled={submitting} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100">
            <span aria-hidden="true" className="text-xl leading-none">×</span>
          </button>
        </header>

        <form onSubmit={submit} noValidate className="space-y-4 px-5 py-5 sm:px-7">
          {formError && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700" role="alert">{formError}</p>}

          {!universityId && (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">University</span>
              <select value={selectedUniversityId} onChange={(event) => setSelectedUniversityId(event.target.value)} required disabled={loadingUniversities} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy">
                <option value="">{loadingUniversities ? 'Loading universities…' : 'Select university'}</option>
                {universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}
              </select>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">{isStudio ? 'Design service' : 'Academic service'}</span>
            <select
              value={values.service_id}
              onChange={(event) => setValues((current) => ({ ...current, service_id: event.target.value }))}
              required
              aria-invalid={Boolean(errors.service_id)}
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy focus:border-emerald focus:outline-none focus:ring-4 focus:ring-emerald/10"
            >
              <option value="">Choose a service</option>
              {services.map((service) => <option value={service.id} key={service.id}>{service.name} · {money(service.starting_price)}</option>)}
            </select>
            {errors.service_id && <span className="text-xs text-rose-600" role="alert">{errors.service_id[0]}</span>}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">Request title</span>
            <input value={values.title} onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))} maxLength={255} required placeholder={isStudio ? 'e.g. Logo for Kampasi coding club' : 'e.g. SPSS analysis for my survey'} className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy placeholder:text-slate-400 focus:border-emerald focus:outline-none focus:ring-4 focus:ring-emerald/10" />
            {errors.title && <span className="text-xs text-rose-600" role="alert">{errors.title[0]}</span>}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">{isStudio ? 'Design brief' : 'Instructions'}</span>
            <textarea value={values.details} onChange={(event) => setValues((current) => ({ ...current, details: event.target.value }))} rows={4} maxLength={20000} required placeholder={isStudio ? 'Describe the audience, style, content and goals for your design…' : 'Share your context, requirements and what kind of support you need…'} className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm text-navy placeholder:text-slate-400 focus:border-emerald focus:outline-none focus:ring-4 focus:ring-emerald/10" />
            {errors[isStudio ? 'design_brief' : 'instructions'] && <span className="text-xs text-rose-600" role="alert">{errors[isStudio ? 'design_brief' : 'instructions'][0]}</span>}
          </label>

          {isStudio && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Brand colors <span className="font-normal text-slate-400">(optional)</span></span>
                <input value={values.brand_colors} onChange={(event) => setValues((current) => ({ ...current, brand_colors: event.target.value }))} placeholder="e.g. Emerald, white and charcoal" className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">Dimensions or format <span className="font-normal text-slate-400">(optional)</span></span>
                <input value={values.dimensions_or_format} onChange={(event) => setValues((current) => ({ ...current, dimensions_or_format: event.target.value }))} placeholder="e.g. A4 portrait or 16:9 slides" className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" />
              </label>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Preferred deadline <span className="font-normal text-slate-400">(optional)</span></span>
              <input type="date" min={minDeadline} value={values.deadline} onChange={(event) => setValues((current) => ({ ...current, deadline: event.target.value }))} className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" />
              {errors.deadline && <span className="text-xs text-rose-600" role="alert">{errors.deadline[0]}</span>}
            </label>
            <div className="flex items-end rounded-xl bg-slate-50 px-3 py-2.5 text-xs leading-5 text-slate-500">
              <CalendarDays aria-hidden="true" className="mr-2 size-4 shrink-0 text-emerald" />
              Your provider will confirm the price and turnaround before work begins.
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">{isStudio ? 'Reference files or images' : 'Attachments'} <span className="font-normal text-slate-400">(optional)</span></span>
            <label
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); chooseFiles(event.dataTransfer.files) }}
              className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center hover:border-emerald/50 hover:bg-emerald/[0.03]"
            >
              <input type="file" multiple accept={rules.accept} className="sr-only" onChange={(event) => chooseFiles(event.target.files)} aria-label="Choose request attachments" />
              <UploadCloud aria-hidden="true" className="size-6 text-emerald" />
              <span className="mt-2 text-xs font-bold text-slate-700">Drop files here or browse</span>
              <span className="mt-1 text-[10px] text-slate-500">{rules.hint}</span>
            </label>
            {files.length > 0 && (
              <ul className="space-y-1.5">
                {files.map((file, index) => (
                  <li key={`${file.name}-${file.size}-${index}`} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="min-w-0 truncate text-slate-700">{file.name}</span>
                    <button type="button" onClick={() => removeFile(index)} aria-label={`Remove ${file.name}`} className="shrink-0 font-semibold text-rose-600">Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={submitting} disabled={!services.length}>
              <Plus aria-hidden="true" className="size-4" /> Submit request
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export function ServiceModulePage({ kind, api }) {
  const isStudio = kind === 'studio'
  const { user } = useAuth()
  const universityId = user?.student_profile?.university_id ?? user?.student_profile?.university?.id ?? ''
  const [tab, setTab] = useState('catalogue')
  const [services, setServices] = useState([])
  const [requests, setRequests] = useState([])
  const [loadingServices, setLoadingServices] = useState(true)
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [notice, setNotice] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    let active = true
    api.getServices()
      .then((response) => {
        if (active) setServices(response.data ?? [])
      })
      .catch((error) => {
        if (active) setRequestError(error.response?.data?.message ?? 'The service catalogue could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadingServices(false)
      })
    return () => { active = false }
  }, [api])

  useEffect(() => {
    if (tab !== 'requests') return undefined
    let active = true
    api.getMyRequests()
      .then((response) => {
        if (active) setRequests(response.data ?? [])
      })
      .catch((error) => {
        if (active) setRequestError(error.response?.data?.message ?? 'Your requests could not be loaded.')
      })
      .finally(() => {
        if (active) setLoadingRequests(false)
      })
    return () => { active = false }
  }, [api, tab])

  const sortedServices = useMemo(() => services, [services])
  const title = isStudio ? 'Creative Studio' : 'Academic Assistance'
  const subtitle = isStudio
    ? 'Thoughtful design support for your campus ideas.'
    : 'Get expert help with research, analysis and academic writing.'
  const catalogueLabel = isStudio ? 'Design Catalogue' : 'Service Catalogue'
  const requestsLabel = isStudio ? 'My Design Orders' : 'My Requests'
  const detailBase = isStudio ? '/studio/requests' : '/assistance/requests'

  function changeTab(nextTab) {
    if (nextTab === 'requests') {
      setLoadingRequests(true)
      setRequestError('')
    }
    setTab(nextTab)
  }

  function requestSubmitted(response) {
    setModalOpen(false)
    setLoadingRequests(true)
    setTab('requests')
    setRequests((current) => [response.data, ...current.filter((item) => item.id !== response.data?.id)].filter(Boolean))
    setNotice(response.message ?? (isStudio ? 'Design brief submitted.' : 'Service request submitted.'))
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-4 py-3 text-sm text-emerald" role="status">
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" /> {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss message" className="ml-auto text-emerald/70">×</button>
        </div>
      )}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald">
            {isStudio ? <Palette aria-hidden="true" className="size-3.5" /> : <BookOpenCheck aria-hidden="true" className="size-3.5" />}
            {isStudio ? 'Kampasi creative services' : 'Academic support'}
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)} className="w-full sm:w-auto">
          <Plus aria-hidden="true" className="size-4" /> {isStudio ? 'Submit Design Brief' : 'Request Service'}
        </Button>
      </header>

      <div className="flex gap-1 border-b border-slate-200" role="tablist" aria-label={`${title} sections`}>
        {[['catalogue', catalogueLabel], ['requests', requestsLabel]].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => changeTab(id)} className={`border-b-2 px-4 py-3 text-xs font-semibold transition ${tab === id ? 'border-emerald text-emerald' : 'border-transparent text-slate-500 hover:text-navy'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'catalogue' ? (
        <>
          {!isStudio && (
            <aside className="flex gap-3 rounded-2xl border border-amber/20 bg-amber/[0.06] p-4 sm:p-5">
              <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-700" />
              <div>
                <h3 className="text-sm font-bold text-navy">Academic integrity matters</h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">Our experts provide guidance and feedback to support your learning. They do not complete assessed work on your behalf.</p>
              </div>
            </aside>
          )}
          {requestError && tab === 'catalogue' && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{requestError}</p>}
          {loadingServices ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading service catalogue">
              {[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-white shadow-sm" />)}
            </div>
          ) : sortedServices.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sortedServices.map((service, index) => (
                <article key={service.id} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald/25 hover:shadow-lg hover:shadow-navy/5">
                  <span className={`grid size-11 place-items-center rounded-xl ${isStudio ? 'bg-violet-50 text-violet-700' : 'bg-emerald/10 text-emerald'}`}>
                    {isStudio ? <Brush aria-hidden="true" className="size-5" /> : <FileText aria-hidden="true" className="size-5" />}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-navy">{service.name}</h3>
                  <p className="mt-2 flex-1 text-xs leading-5 text-slate-500">{service.description}</p>
                  <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Starting price</p>
                      <p className="mt-1 text-sm font-bold text-navy">{money(service.starting_price)}</p>
                      {isStudio && <p className="mt-1 text-[10px] text-slate-500">{service.max_revisions ?? 2} included revisions</p>}
                    </div>
                    <Button type="button" onClick={() => setModalOpen(true)} className="min-h-10 px-3 text-xs">
                      {isStudio ? 'Start a brief' : 'Request service'} <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </Button>
                  </div>
                  {index === 0 && !isStudio && <span className="sr-only">Popular academic service</span>}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">No active services are available right now.</p>
            </div>
          )}
        </>
      ) : (
        <section className="space-y-3" aria-label={requestsLabel}>
          {requestError && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{requestError}</p>}
          {loadingRequests ? (
            [1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-white shadow-sm" />)
          ) : requests.length ? requests.map((request) => {
            const assigned = request.assigned_expert?.user?.name
              ?? request.assigned_designer?.user?.name
              ?? request.assignedExpert?.user?.name
              ?? request.assignedDesigner?.user?.name
            return (
              <article key={request.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald">{request.reference_code}</p>
                    <RequestStatusBadge status={request.status} />
                  </div>
                  <h3 className="mt-2 truncate text-sm font-bold text-navy">{request.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{request.service?.name ?? (isStudio ? 'Design request' : 'Academic service')}</p>
                  <p className="mt-1 text-xs text-slate-500">Provider: {assigned ?? 'Awaiting assignment'}</p>
                </div>
                <Link to={`${detailBase}/${request.id}`} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-navy transition hover:border-emerald/30 hover:bg-emerald/5">
                  View &amp; Manage <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </article>
            )
          }) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-xl bg-slate-100 text-slate-500"><FileText aria-hidden="true" className="size-5" /></span>
              <h3 className="mt-3 text-sm font-bold text-navy">No requests yet</h3>
              <p className="mt-1 text-xs text-slate-500">Your {isStudio ? 'design orders' : 'academic support requests'} will appear here.</p>
            </div>
          )}
        </section>
      )}

      {modalOpen && <SubmitRequestModal kind={kind} services={services} universityId={universityId} onClose={() => setModalOpen(false)} onSubmitted={requestSubmitted} />}
    </div>
  )
}
