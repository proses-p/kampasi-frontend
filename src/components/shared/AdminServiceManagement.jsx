import {
  CheckCircle2,
  ClipboardList,
  Palette,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'
import { assistanceApi } from '../../services/endpoints/assistanceApi'
import { studioApi } from '../../services/endpoints/studioApi'
import { RequestStatusBadge } from './RequestStatusBadge'

const tabs = [
  { id: 'academic', label: 'Academic Requests' },
  { id: 'creative', label: 'Creative Requests' },
  { id: 'providers', label: 'Manage Experts & Designers' },
]

function providerName(request, kind) {
  return kind === 'academic'
    ? request.assigned_expert?.user?.name
    : request.assigned_designer?.user?.name
}

function RequestAssignmentList({ kind, requests, providers, onAssign, assigningId }) {
  const isAcademic = kind === 'academic'
  const available = providers.filter((provider) => provider.is_verified && provider.is_available)
  const [selected, setSelected] = useState({})

  if (!requests.length) {
    return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center"><ClipboardList aria-hidden="true" className="mx-auto size-7 text-slate-400" /><h3 className="mt-3 text-sm font-bold text-navy">No requests found</h3></div>
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => {
        const assigned = providerName(request, kind)
        const canAssign = ['submitted', 'assigned'].includes(request.status)
        return (
          <article key={request.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-emerald">{request.reference_code}</span>
                <RequestStatusBadge status={request.status} />
              </div>
              <h3 className="mt-2 text-sm font-bold text-navy">{request.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{request.service?.name} · {request.student?.name ?? 'Student'} · {request.university?.name}</p>
              <p className="mt-1 text-xs text-slate-500">{assigned ? `Assigned: ${assigned}` : 'Awaiting provider assignment'}</p>
            </div>
            {canAssign && (
              <form className="flex w-full shrink-0 gap-2 sm:w-auto" onSubmit={(event) => {
                event.preventDefault()
                const providerId = selected[request.id]
                if (providerId) onAssign(request.id, providerId, kind)
              }}>
                <label className="sr-only" htmlFor={`${kind}-provider-${request.id}`}>{isAcademic ? 'Assign expert' : 'Assign designer'}</label>
                <select
                  id={`${kind}-provider-${request.id}`}
                  value={selected[request.id] ?? ''}
                  onChange={(event) => setSelected((current) => ({ ...current, [request.id]: event.target.value }))}
                  required
                  className="min-h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-navy sm:w-48"
                >
                  <option value="">{available.length ? 'Select available provider' : 'No available providers'}</option>
                  {available.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.user?.name ?? `User #${provider.user_id}`} · {isAcademic ? provider.specialization : provider.specialty}
                    </option>
                  ))}
                </select>
                <Button type="submit" loading={assigningId === request.id} disabled={!available.length} className="min-h-10 px-3 text-xs">Assign</Button>
              </form>
            )}
          </article>
        )
      })}
    </div>
  )
}

function ProviderRegistrationForm({ kind, onRegistered, registering }) {
  const isAcademic = kind === 'academic'
  const [values, setValues] = useState({
    user_id: '',
    specialization: '',
    specialty: '',
    qualifications: '',
    portfolio_url: '',
    bio: '',
  })

  async function submit(event) {
    event.preventDefault()
    const payload = {
      user_id: Number(values.user_id),
      bio: values.bio || null,
      ...(isAcademic
        ? { specialization: values.specialization, qualifications: values.qualifications || null }
        : { specialty: values.specialty, portfolio_url: values.portfolio_url || null }),
    }
    await onRegistered(kind, payload, () => setValues({
      user_id: '',
      specialization: '',
      specialty: '',
      qualifications: '',
      portfolio_url: '',
      bio: '',
    }))
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className={`grid size-9 place-items-center rounded-xl ${isAcademic ? 'bg-emerald/10 text-emerald' : 'bg-violet-50 text-violet-700'}`}>{isAcademic ? <ShieldCheck aria-hidden="true" className="size-4" /> : <Palette aria-hidden="true" className="size-4" />}</span>
        <div><h3 className="text-sm font-bold text-navy">Register {isAcademic ? 'academic expert' : 'designer'}</h3><p className="text-[10px] text-slate-500">The account is verified and enabled on registration.</p></div>
      </div>
      <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Existing user ID
        <input type="number" min="1" value={values.user_id} onChange={(event) => setValues((current) => ({ ...current, user_id: event.target.value }))} required className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" placeholder="Enter the Kampasi account ID" />
      </label>
      <label className="block space-y-1 text-[10px] font-semibold text-slate-600">{isAcademic ? 'Specialization' : 'Design specialty'}
        <input value={isAcademic ? values.specialization : values.specialty} onChange={(event) => setValues((current) => ({ ...current, [isAcademic ? 'specialization' : 'specialty']: event.target.value }))} maxLength="255" required className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" />
      </label>
      {isAcademic && <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Qualifications <span className="font-normal">(optional)</span><input value={values.qualifications} onChange={(event) => setValues((current) => ({ ...current, qualifications: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" /></label>}
      {!isAcademic && <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Portfolio URL <span className="font-normal">(optional)</span><input type="url" value={values.portfolio_url} onChange={(event) => setValues((current) => ({ ...current, portfolio_url: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" /></label>}
      <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Bio <span className="font-normal">(optional)</span><textarea rows="2" value={values.bio} onChange={(event) => setValues((current) => ({ ...current, bio: event.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-navy" /></label>
      <Button type="submit" loading={registering === kind} className="w-full min-h-10 text-xs"><UserPlus aria-hidden="true" className="size-4" /> Register provider</Button>
    </form>
  )
}

export function AdminServiceManagement() {
  const { hasRole } = useAuth()
  const [tab, setTab] = useState('academic')
  const [academicRequests, setAcademicRequests] = useState([])
  const [creativeRequests, setCreativeRequests] = useState([])
  const [experts, setExperts] = useState([])
  const [designers, setDesigners] = useState([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState([])
  const [notice, setNotice] = useState(null)
  const [assigningId, setAssigningId] = useState(null)
  const [registering, setRegistering] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!hasRole('admin')) return undefined
    let active = true
    const loadRequests = tab === 'academic'
      ? Promise.all([assistanceApi.getAdminRequests(), assistanceApi.getAdminExperts()])
      : tab === 'creative'
        ? Promise.all([studioApi.getAdminRequests(), studioApi.getAdminDesigners()])
        : Promise.all([assistanceApi.getAdminExperts(), studioApi.getAdminDesigners()])
    loadRequests
      .then((response) => {
        if (!active) return
        if (tab === 'academic') {
          setAcademicRequests(response[0].data ?? [])
          setExperts(response[1].data ?? [])
        } else if (tab === 'creative') {
          setCreativeRequests(response[0].data ?? [])
          setDesigners(response[1].data ?? [])
        }
        else {
          setExperts(response[0].data ?? [])
          setDesigners(response[1].data ?? [])
        }
      })
      .catch((error) => {
        if (active) setErrors([error.response?.data?.message ?? 'Management data could not be loaded.'])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [hasRole, tab, refresh])

  async function assign(requestId, providerId, kind) {
    setAssigningId(requestId)
    try {
      const response = kind === 'academic'
        ? await assistanceApi.assignExpert(requestId, providerId)
        : await studioApi.assignDesigner(requestId, providerId)
      setNotice({ message: response.message ?? 'Provider assigned.', type: 'success' })
      setLoading(true)
      setRefresh((current) => current + 1)
    } catch (error) {
      setNotice({ message: error.response?.data?.message ?? 'The request could not be assigned.', type: 'error' })
    } finally {
      setAssigningId(null)
    }
  }

  async function register(kind, payload, reset) {
    setRegistering(kind)
    try {
      const response = kind === 'academic'
        ? await assistanceApi.registerExpert(payload)
        : await studioApi.registerDesigner(payload)
      setNotice({ message: response.message ?? 'Provider registered and verified.', type: 'success' })
      reset()
      setLoading(true)
      setRefresh((current) => current + 1)
    } catch (error) {
      const message = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat()[0]
        : error.response?.data?.message
      setNotice({ message: message ?? 'The provider could not be registered.', type: 'error' })
    } finally {
      setRegistering('')
    }
  }

  if (!hasRole('admin')) {
    return <section className="rounded-2xl border border-rose-200 bg-white p-7 text-center"><ShieldCheck aria-hidden="true" className="mx-auto size-8 text-rose-500" /><h2 className="mt-3 text-lg font-bold text-navy">Admin access required</h2><p className="mt-1 text-sm text-slate-500">Service assignments and provider registration are restricted to administrators.</p></section>
  }

  const providers = tab === 'academic' ? experts : designers
  const requests = tab === 'academic' ? academicRequests : creativeRequests

  function changeTab(nextTab) {
    setLoading(true)
    setErrors([])
    setTab(nextTab)
  }

  function refreshData() {
    setLoading(true)
    setErrors([])
    setRefresh((current) => current + 1)
  }

  return (
    <div className="space-y-5">
      {notice && <p role="status" className={`rounded-xl px-4 py-3 text-xs ${notice.type === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-emerald/5 text-emerald'}`}>{notice.message}</p>}
      <header><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">Admin workspace</p><h2 className="mt-2 text-2xl font-bold text-navy">Services management</h2><p className="mt-1 text-sm text-slate-500">Coordinate academic and creative requests and manage verified providers.</p></header>
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Service management sections">
        {tabs.map(({ id, label }) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => changeTab(id)} className={`shrink-0 border-b-2 px-3 py-3 text-xs font-semibold ${tab === id ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>{label}</button>)}
      </div>

      {errors.map((error) => <p role="alert" key={error} className="rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>)}
      {loading ? (
        [1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-white" />)
      ) : tab === 'providers' ? (
        <div className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <ProviderRegistrationForm kind="academic" onRegistered={register} registering={registering} />
            <ProviderRegistrationForm kind="creative" onRegistered={register} registering={registering} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {[[experts, 'Academic experts'], [designers, 'Designers']].map(([list, label]) => (
              <section key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-navy">{label}</h3><span className="text-[10px] text-slate-500">{list.length} registered</span></div>
                <ul className="mt-3 space-y-2">
                  {list.length ? list.map((provider) => <li key={provider.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5"><span className="min-w-0"><span className="block truncate text-xs font-semibold text-navy">{provider.user?.name ?? `User #${provider.user_id}`}</span><span className="mt-0.5 block truncate text-[10px] text-slate-500">{provider.specialization ?? provider.specialty}</span></span><span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${provider.is_verified && provider.is_available ? 'bg-emerald/10 text-emerald' : 'bg-amber/10 text-amber-800'}`}>{provider.is_verified ? provider.is_available ? 'Available' : 'Unavailable' : 'Unverified'}</span></li>) : <li className="py-4 text-xs text-slate-500">No providers registered yet.</li>}
                </ul>
              </section>
            ))}
          </div>
        </div>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3">
            <p className="text-xs text-slate-600">{requests.length} {tab === 'academic' ? 'academic' : 'creative'} requests loaded</p>
            <button type="button" onClick={refreshData} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald"><RefreshCw aria-hidden="true" className="size-3.5" /> Refresh</button>
          </div>
          <RequestAssignmentList kind={tab} requests={requests} providers={providers} onAssign={assign} assigningId={assigningId} />
        </section>
      )}
      {!loading && tab === 'providers' && <p className="flex items-center gap-2 text-[10px] text-slate-500"><CheckCircle2 aria-hidden="true" className="size-3.5 text-emerald" /> Registration automatically verifies the provider and enables assignment.</p>}
    </div>
  )
}
