import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Plus,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { contributorApi } from '../../../services/endpoints/contributorApi'
import { entryStatus, formatDate, payloadData, statusClass, statusLabel } from '../contributorUtils'

function collection(entries, key, type, titleSelector) {
  return (entries?.[key] ?? []).map((entry) => ({
    id: `${key}-${entry.id}`,
    type,
    title: titleSelector(entry),
    submittedAt: entry.created_at ?? entry.submitted_at,
    status: entryStatus(entry),
    reason: entry.rejection_reason,
  }))
}

export function ContributorDashboardPage() {
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    contributorApi.getMyEntries()
      .then((response) => {
        if (active) setEntries(payloadData(response) ?? {})
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Your submissions could not be loaded.')
      })
    return () => { active = false }
  }, [])

  const submissions = useMemo(() => {
    if (!entries) return []
    return [
      ...collection(entries, 'academic_materials', 'Academic material', (entry) => entry.title),
      ...collection(entries, 'universities', 'University', (entry) => entry.name),
      ...collection(entries, 'programmes', 'Programme', (entry) => entry.name),
      ...collection(entries, 'courses', 'Course', (entry) => `${entry.code} — ${entry.name}`),
      ...collection(entries, 'vendors', 'Vendor', (entry) => entry.business_name),
    ].sort((first, second) => new Date(second.submittedAt ?? 0) - new Date(first.submittedAt ?? 0))
  }, [entries])

  const metrics = [
    { label: 'Total Materials Submitted', value: entries?.academic_materials?.length ?? 0, icon: BookOpenCheck, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Approved & Live', value: submissions.filter((entry) => entry.status === 'approved').length, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Admin Approval', value: submissions.filter((entry) => entry.status === 'pending').length, icon: Clock3, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Vendors / Courses Submitted', value: (entries?.vendors?.length ?? 0) + (entries?.courses?.length ?? 0), icon: GraduationCap, tint: 'bg-violet-50 text-violet-700' },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-br from-navy via-[#182a45] to-emerald p-5 text-white shadow-lg sm:flex-row sm:items-end sm:p-7">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100">
            <GraduationCap aria-hidden="true" className="size-3.5" /> Contributor workspace
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">Contributor Operations Hub</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">Manage campus content and operational submissions from one place.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Link to="/contributor/materials" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-xs font-bold hover:bg-white/20"><Plus className="size-4" /> Upload Material</Link>
          <Link to="/contributor/academics" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-xs font-bold hover:bg-white/20"><Plus className="size-4" /> Add Course / University</Link>
          <Link to="/contributor/vendors" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-amber px-3 text-xs font-bold text-navy hover:bg-amber/90"><Plus className="size-4" /> Register Vendor</Link>
        </div>
      </header>

      <aside className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-4 text-sm leading-6 text-sky-950">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-sky-700" />
        <p>All materials, academic structures, and vendors you submit remain in Pending status until verified and approved by a Platform Administrator.</p>
      </aside>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <section aria-label="Operational metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">{label}</span>
              <span className={`grid size-9 place-items-center rounded-xl ${tint}`}><Icon aria-hidden="true" className="size-4" /></span>
            </div>
            <p className="mt-4 text-2xl font-extrabold tracking-tight text-navy">{entries ? value.toLocaleString() : <span className="inline-block h-7 w-12 animate-pulse rounded bg-slate-100" />}</p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-navy">Recent submissions</h3>
            <p className="mt-1 text-xs text-slate-500">Track what you have sent for administrator review.</p>
          </div>
          <Link to="/contributor/academics" className="inline-flex items-center gap-1 text-xs font-bold text-emerald hover:text-emerald-800">Manage entries <ArrowRight className="size-3.5" /></Link>
        </div>
        {!entries ? (
          <div className="space-y-3 p-5" aria-label="Loading recent submissions">{[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-slate-50" />)}</div>
        ) : submissions.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
                <tr><th className="px-5 py-3">Item type</th><th className="px-5 py-3">Title / name</th><th className="px-5 py-3">Date submitted</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.slice(0, 10).map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-5 py-3.5 font-semibold text-slate-600">{entry.type}</td>
                    <td className="max-w-[360px] truncate px-5 py-3.5 font-bold text-navy">{entry.title || 'Untitled submission'}{entry.reason && <p className="mt-1 truncate font-normal text-rose-600">Reason: {entry.reason}</p>}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDate(entry.submittedAt)}</td>
                    <td className="px-5 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(entry.status)}`}>{statusLabel(entry.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Upload aria-hidden="true" className="mx-auto size-7 text-slate-300" />
            <p className="mt-3 text-sm font-bold text-navy">No submissions yet</p>
            <p className="mt-1 text-xs text-slate-500">Use a quick action above to add your first campus contribution.</p>
          </div>
        )}
      </section>
    </div>
  )
}
