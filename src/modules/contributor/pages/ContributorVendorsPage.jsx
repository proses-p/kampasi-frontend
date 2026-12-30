import { AlertCircle, BadgeCheck, LoaderCircle, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { contributorApi } from '../../../services/endpoints/contributorApi'
import { entryStatus, formatDate, payloadData, statusClass, statusLabel } from '../contributorUtils'

const initialForm = {
  business_name: '',
  university_id: '',
  location_on_campus: '',
  contact_phone: '',
  owner_email: '',
  description: '',
}

function listFrom(payload) {
  const value = payloadData(payload)
  return Array.isArray(value) ? value : []
}

function makeSlug(value) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function ContributorVendorsPage() {
  const [universities, setUniversities] = useState([])
  const [vendors, setVendors] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadData() {
    const [universityResponse, entriesResponse] = await Promise.all([
      contributorApi.getUniversities(),
      contributorApi.getMyEntries(),
    ])
    setUniversities(listFrom(universityResponse))
    setVendors(payloadData(entriesResponse)?.vendors ?? [])
  }

  useEffect(() => {
    let active = true
    Promise.all([contributorApi.getUniversities(), contributorApi.getMyEntries()])
      .then(([universityResponse, entriesResponse]) => {
        if (!active) return
        setUniversities(listFrom(universityResponse))
        setVendors(payloadData(entriesResponse)?.vendors ?? [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Vendor records could not be loaded.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await contributorApi.submitVendor({
        ...form,
        slug: makeSlug(form.business_name),
      })
      setForm(initialForm)
      await loadData()
      setNotice('Vendor submitted. It will remain hidden from students until an administrator verifies it.')
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'Vendor registration could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald">Contributor operations</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy">Vendor Onboarding</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Submit campus food vendor details for Platform Administrator verification.</p>
      </header>

      <aside className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>Vendor listings are not visible in the student marketplace until an administrator verifies the vendor. The owner must already have a Kampasi account using the email you provide.</p>
      </aside>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{notice}</p>}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-orange-50 text-orange-700"><Store aria-hidden="true" className="size-5" /></span>
            <div><h3 className="text-sm font-bold text-navy">Register a campus vendor</h3><p className="text-[10px] text-slate-500">Sent for administrator verification</p></div>
          </div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Business name<input required maxLength={255} value={form.business_name} onChange={(event) => setForm({ ...form, business_name: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Approved university<select required value={form.university_id} onChange={(event) => setForm({ ...form, university_id: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy focus:border-emerald focus:outline-none"><option value="">Select university</option>{universities.map((university) => <option key={university.id} value={university.id}>{university.short_name} — {university.name}</option>)}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Campus location<input required maxLength={255} value={form.location_on_campus} onChange={(event) => setForm({ ...form, location_on_campus: event.target.value })} placeholder="e.g. Main gate, Student Centre" className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-semibold text-slate-600">Contact phone<input required type="tel" maxLength={255} value={form.contact_phone} onChange={(event) => setForm({ ...form, contact_phone: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
            <label className="block space-y-1 text-xs font-semibold text-slate-600">Owner account email<input required type="email" maxLength={255} value={form.owner_email} onChange={(event) => setForm({ ...form, owner_email: event.target.value })} placeholder="owner@example.com" className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          </div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Description <span className="font-normal text-slate-400">(optional)</span><textarea rows="3" maxLength={10000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <Button type="submit" loading={busy} disabled={!universities.length} className="w-full"><Store className="size-4" />Submit vendor for verification</Button>
        </form>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
            <h3 className="text-sm font-bold text-navy">Your vendor submissions</h3>
            <p className="mt-1 text-xs text-slate-500">Review verification status and any administrator feedback.</p>
          </div>
          {loading ? <div className="grid place-items-center p-12"><LoaderCircle aria-label="Loading vendors" className="size-5 animate-spin text-emerald" /></div> : vendors.length ? (
            <div className="divide-y divide-slate-100">
              {vendors.map((vendor) => {
                const status = entryStatus(vendor)
                return (
                  <article key={vendor.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700"><Store aria-hidden="true" className="size-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-xs font-bold text-navy">{vendor.business_name}</h4>
                      <p className="mt-1 text-[10px] text-slate-500">{vendor.university?.short_name ?? vendor.university?.name ?? 'University'} · {vendor.location_on_campus} · {formatDate(vendor.created_at)}</p>
                      {vendor.rejection_reason && <p className="mt-1 text-xs text-rose-600">Reason: {vendor.rejection_reason}</p>}
                    </div>
                    {status === 'approved' && <BadgeCheck aria-label="Verified vendor" className="size-5 text-emerald" />}
                    <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(status)}`}>{statusLabel(status)}</span>
                  </article>
                )
              })}
            </div>
          ) : <div className="px-5 py-12 text-center"><Store aria-hidden="true" className="mx-auto size-7 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No vendor submissions yet</p></div>}
        </section>
      </section>
    </div>
  )
}
