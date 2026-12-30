import { AlertCircle, BookOpenCheck, FileText, LoaderCircle, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { libraryApi } from '../../../services/endpoints/libraryApi'
import { contributorApi } from '../../../services/endpoints/contributorApi'
import { entryStatus, formatDate, payloadData, statusClass, statusLabel } from '../contributorUtils'

const initialForm = {
  title: '',
  description: '',
  university_id: '',
  programme_id: '',
  course_id: '',
  category_id: '',
  academic_year: '',
}

function listFrom(payload) {
  const value = payloadData(payload)
  return Array.isArray(value) ? value : []
}

export function ContributorMaterialsPage() {
  const [form, setForm] = useState(initialForm)
  const [file, setFile] = useState(null)
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadMaterials() {
    const response = await libraryApi.getMySubmissions()
    setMaterials(listFrom(response))
  }

  useEffect(() => {
    let active = true
    Promise.all([
      contributorApi.getUniversities(),
      contributorApi.getMyEntries(),
      libraryApi.getCategories(),
    ])
      .then(([universityResponse, entriesResponse, categoriesResponse]) => {
        if (!active) return
        setUniversities(listFrom(universityResponse))
        setMaterials(payloadData(entriesResponse)?.academic_materials ?? [])
        setCategories(listFrom(categoriesResponse))
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Academic materials could not be loaded.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!form.university_id) return undefined
    let active = true
    contributorApi.getProgrammes(form.university_id)
      .then((response) => { if (active) setProgrammes(listFrom(response)) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message ?? 'Programmes could not be loaded.') })
    return () => { active = false }
  }, [form.university_id])

  useEffect(() => {
    if (!form.programme_id) return undefined
    let active = true
    contributorApi.getCourses(form.programme_id)
      .then((response) => { if (active) setCourses(listFrom(response)) })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message ?? 'Courses could not be loaded.') })
    return () => { active = false }
  }, [form.programme_id])

  async function submit(event) {
    event.preventDefault()
    if (!file) {
      setError('Choose a file to submit.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('The selected file is larger than 20 MB.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const data = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value) data.append(key, value)
      })
      data.append('file', file)
      await libraryApi.submitMaterial(data)
      setForm(initialForm)
      setFile(null)
      await loadMaterials()
      setNotice('Material submitted. It will be published after administrator approval.')
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'Material could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald">Contributor operations</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy">Academic Materials</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Upload study resources and track their review status before they appear in the library.</p>
      </header>
      <aside className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"><AlertCircle className="mt-0.5 size-4 shrink-0" /><p>Files must be 20 MB or smaller. All uploads remain private until approved by an administrator.</p></aside>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{notice}</p>}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Upload className="size-5" /></span><div><h3 className="text-sm font-bold text-navy">Upload a study resource</h3><p className="text-[10px] text-slate-500">PDF, Word, PowerPoint or spreadsheet</p></div></div>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Title<input required maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Description <span className="font-normal text-slate-400">(optional)</span><textarea rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy" /></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">University<select required value={form.university_id} onChange={(event) => { setForm({ ...form, university_id: event.target.value, programme_id: '', course_id: '' }); setProgrammes([]); setCourses([]) }} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy"><option value="">Select university</option>{universities.map((university) => <option key={university.id} value={university.id}>{university.short_name} — {university.name}</option>)}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Programme<select required value={form.programme_id} disabled={!form.university_id} onChange={(event) => { setForm({ ...form, programme_id: event.target.value, course_id: '' }); setCourses([]) }} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy disabled:bg-slate-50"><option value="">Select programme</option>{programmes.map((programme) => <option key={programme.id} value={programme.id}>{programme.code} — {programme.name}</option>)}</select></label>
          <label className="block space-y-1 text-xs font-semibold text-slate-600">Course<select required value={form.course_id} disabled={!form.programme_id} onChange={(event) => setForm({ ...form, course_id: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy disabled:bg-slate-50"><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} — {course.name}</option>)}</select></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-semibold text-slate-600">Category<select required value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy"><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className="block space-y-1 text-xs font-semibold text-slate-600">Academic year<input placeholder="2025/2026" maxLength={9} value={form.academic_year} onChange={(event) => setForm({ ...form, academic_year: event.target.value })} className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-navy" /></label>
          </div>
          <label className="flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-600 hover:border-emerald">
            <FileText aria-hidden="true" className="size-5 shrink-0 text-emerald" />
            <span className="min-w-0 flex-1"><span className="block font-bold text-navy">{file?.name ?? 'Choose a material file'}</span><span className="mt-1 block">{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'Maximum size 20 MB'}</span></span>
            <input required={!file} type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="sr-only" />
          </label>
          <Button type="submit" loading={busy} className="w-full"><Upload className="size-4" />Submit for review</Button>
        </form>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-4 sm:px-5"><h3 className="text-sm font-bold text-navy">Your material submissions</h3><p className="mt-1 text-xs text-slate-500">Materials are published only after approval.</p></div>
          {loading ? <div className="grid place-items-center p-12"><LoaderCircle aria-label="Loading material submissions" className="size-5 animate-spin text-emerald" /></div> : materials.length ? (
            <div className="divide-y divide-slate-100">
              {materials.map((material) => (
                <article key={material.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-700"><BookOpenCheck className="size-5" /></span>
                  <div className="min-w-0 flex-1"><h4 className="truncate text-xs font-bold text-navy">{material.title}</h4><p className="mt-1 truncate text-[10px] text-slate-500">{material.course?.code ?? material.course?.name ?? 'Course'} · {material.academic_year || 'Academic year not set'} · {formatDate(material.created_at)}</p>{material.rejection_reason && <p className="mt-1 text-xs text-rose-600">Reason: {material.rejection_reason}</p>}</div>
                  <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClass(entryStatus(material))}`}>{statusLabel(entryStatus(material))}</span>
                </article>
              ))}
            </div>
          ) : <div className="px-5 py-12 text-center"><BookOpenCheck aria-hidden="true" className="mx-auto size-7 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No materials submitted yet</p></div>}
        </section>
      </section>
    </div>
  )
}
