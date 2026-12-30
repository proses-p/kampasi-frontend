import { AlertCircle, Building2, BookOpen, CheckCircle2, GraduationCap, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { contributorApi } from '../../../services/endpoints/contributorApi'
import { entryStatus, formatDate, payloadData, statusClass, statusLabel } from '../contributorUtils'

const initialUniversity = { name: '', short_name: '', location: '' }
const initialProgramme = { university_id: '', name: '', code: '', duration_years: '3' }
const initialCourse = { university_id: '', programme_id: '', name: '', code: '', year_of_study: '1', semester: '1' }

function listFrom(payload) {
  const value = payloadData(payload)
  return Array.isArray(value) ? value : []
}

function EntriesList({ title, entries, nameFor }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4">
        <h2 className="text-sm font-bold text-navy">{title}</h2>
      </div>
      {entries.length ? (
        <div className="divide-y divide-slate-100">
          {entries.map((entry) => (
            <article key={entry.id} className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-xs font-bold text-navy">{nameFor(entry)}</h3>
                <p className="mt-1 text-[10px] text-slate-500">{formatDate(entry.created_at)}{entry.rejection_reason ? ` · ${entry.rejection_reason}` : ''}</p>
              </div>
              <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(entryStatus(entry))}`}>{statusLabel(entryStatus(entry))}</span>
            </article>
          ))}
        </div>
      ) : <p className="px-4 py-6 text-center text-xs text-slate-500">No submissions in this category yet.</p>}
    </section>
  )
}

export function ContributorAcademicsPage() {
  const [universities, setUniversities] = useState([])
  const [courseProgrammes, setCourseProgrammes] = useState([])
  const [entries, setEntries] = useState({ universities: [], programmes: [], courses: [] })
  const [universityForm, setUniversityForm] = useState(initialUniversity)
  const [programmeForm, setProgrammeForm] = useState(initialProgramme)
  const [courseForm, setCourseForm] = useState(initialCourse)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadEntries() {
    const [publicUniversities, myEntries] = await Promise.all([
      contributorApi.getUniversities(),
      contributorApi.getMyEntries(),
    ])
    setUniversities(listFrom(publicUniversities))
    const mine = payloadData(myEntries) ?? {}
    setEntries({
      universities: mine.universities ?? [],
      programmes: mine.programmes ?? [],
      courses: mine.courses ?? [],
    })
  }

  useEffect(() => {
    let active = true
    Promise.all([contributorApi.getUniversities(), contributorApi.getMyEntries()])
      .then(([publicUniversities, myEntries]) => {
        if (!active) return
        setUniversities(listFrom(publicUniversities))
        const mine = payloadData(myEntries) ?? {}
        setEntries({
          universities: mine.universities ?? [],
          programmes: mine.programmes ?? [],
          courses: mine.courses ?? [],
        })
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Academic entries could not be loaded.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!courseForm.university_id) return undefined
    let active = true
    contributorApi.getProgrammes(courseForm.university_id)
      .then((response) => { if (active) setCourseProgrammes(listFrom(response)) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message ?? 'Programmes could not be loaded.') })
    return () => { active = false }
  }, [courseForm.university_id])

  async function submit(event, type) {
    event.preventDefault()
    setBusy(type)
    setError('')
    setNotice('')
    try {
      if (type === 'university') {
        await contributorApi.submitUniversity(universityForm)
        setUniversityForm(initialUniversity)
      } else if (type === 'programme') {
        const { university_id: universityId, ...data } = programmeForm
        await contributorApi.submitProgramme(universityId, data)
        setProgrammeForm(initialProgramme)
      } else {
        const data = { ...courseForm }
        const programmeId = data.programme_id
        delete data.programme_id
        delete data.university_id
        await contributorApi.submitCourse(programmeId, data)
        setCourseForm(initialCourse)
      }
      await loadEntries()
      setNotice('Your academic entry was submitted for administrator approval.')
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'The academic entry could not be submitted.')
    } finally {
      setBusy('')
    }
  }

  const universityOptions = universities.map((university) => (
    <option key={university.id} value={university.id}>{university.short_name} — {university.name}</option>
  ))
  const courseProgrammeSelectOptions = courseProgrammes.map((programme) => (
    <option key={programme.id} value={programme.id}>{programme.code} — {programme.name}</option>
  ))

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald">Contributor operations</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy">Universities &amp; Courses</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Submit campus structures for review. Programme and course submissions must belong to approved parent records.</p>
      </header>

      <aside className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <p>New universities, programmes, and courses are not visible to students until a Platform Administrator approves them.</p>
      </aside>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>}
      {notice && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"><CheckCircle2 className="size-4" />{notice}</p>}

      <section className="grid gap-4 xl:grid-cols-3">
        <form onSubmit={(event) => submit(event, 'university')} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-sky-50 text-sky-700"><Building2 className="size-5" /></span><div><h3 className="text-sm font-bold text-navy">Submit a University</h3><p className="text-[10px] text-slate-500">Requires administrator approval</p></div></div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">University name<input required maxLength={255} value={universityForm.name} onChange={(event) => setUniversityForm({ ...universityForm, name: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Short name<input required maxLength={255} value={universityForm.short_name} onChange={(event) => setUniversityForm({ ...universityForm, short_name: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Location <span className="font-normal text-slate-400">(optional)</span><input value={universityForm.location} onChange={(event) => setUniversityForm({ ...universityForm, location: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy focus:border-emerald focus:outline-none" /></label>
          <Button type="submit" loading={busy === 'university'} className="w-full"><Send className="size-4" />Submit University</Button>
        </form>

        <form onSubmit={(event) => submit(event, 'programme')} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><GraduationCap className="size-5" /></span><div><h3 className="text-sm font-bold text-navy">Submit a Programme</h3><p className="text-[10px] text-slate-500">Choose an approved university</p></div></div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">University<select required value={programmeForm.university_id} onChange={(event) => setProgrammeForm({ ...programmeForm, university_id: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy"><option value="">Select university</option>{universityOptions}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Programme name<input required maxLength={255} value={programmeForm.name} onChange={(event) => setProgrammeForm({ ...programmeForm, name: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label>
          <div className="grid grid-cols-2 gap-3"><label className="block space-y-1 text-xs font-semibold text-slate-600">Programme code<input required maxLength={255} value={programmeForm.code} onChange={(event) => setProgrammeForm({ ...programmeForm, code: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label><label className="block space-y-1 text-xs font-semibold text-slate-600">Duration (years)<input required type="number" min="1" max="127" value={programmeForm.duration_years} onChange={(event) => setProgrammeForm({ ...programmeForm, duration_years: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label></div>
          <Button type="submit" loading={busy === 'programme'} disabled={!programmeForm.university_id} className="w-full"><Send className="size-4" />Submit Programme</Button>
        </form>

        <form onSubmit={(event) => submit(event, 'course')} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><BookOpen className="size-5" /></span><div><h3 className="text-sm font-bold text-navy">Submit a Course</h3><p className="text-[10px] text-slate-500">Choose approved parent records</p></div></div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">University<select required value={courseForm.university_id} onChange={(event) => { setCourseForm({ ...courseForm, university_id: event.target.value, programme_id: '' }); setCourseProgrammes([]) }} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy"><option value="">Select university</option>{universityOptions}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Programme<select required value={courseForm.programme_id} onChange={(event) => setCourseForm({ ...courseForm, programme_id: event.target.value })} disabled={!courseForm.university_id} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy disabled:bg-slate-50"><option value="">Select programme</option>{courseProgrammeSelectOptions}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Course name<input required maxLength={255} value={courseForm.name} onChange={(event) => setCourseForm({ ...courseForm, name: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Code<input required maxLength={255} value={courseForm.code} onChange={(event) => setCourseForm({ ...courseForm, code: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-2 text-xs text-navy" /></label>
            <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Year<input required type="number" min="1" max="127" value={courseForm.year_of_study} onChange={(event) => setCourseForm({ ...courseForm, year_of_study: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-2 text-xs text-navy" /></label>
            <label className="block space-y-1 text-[10px] font-semibold text-slate-600">Semester<input required type="number" min="1" max="127" value={courseForm.semester} onChange={(event) => setCourseForm({ ...courseForm, semester: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-2 text-xs text-navy" /></label>
          </div>
          <Button type="submit" loading={busy === 'course'} disabled={!courseForm.programme_id} className="w-full"><Send className="size-4" />Submit Course</Button>
        </form>
      </section>

      {loading ? <div className="grid gap-4 md:grid-cols-3" aria-label="Loading submitted academic entries">{[1, 2, 3].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-white" />)}</div> : (
        <section className="grid gap-4 md:grid-cols-3">
          <EntriesList title="Universities submitted" entries={entries.universities} nameFor={(entry) => `${entry.short_name} — ${entry.name}`} />
          <EntriesList title="Programmes submitted" entries={entries.programmes} nameFor={(entry) => `${entry.code} — ${entry.name}`} />
          <EntriesList title="Courses submitted" entries={entries.courses} nameFor={(entry) => `${entry.code} — ${entry.name}`} />
        </section>
      )}
    </div>
  )
}
