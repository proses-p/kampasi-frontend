import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  FileUp,
  LoaderCircle,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { InputField } from '../../../components/ui/InputField'
import { useAuth } from '../../../hooks/useAuth'
import { libraryApi } from '../../../services/endpoints/libraryApi'

const maxBytes = 20 * 1024 * 1024
const acceptedExtensions = ['pdf', 'doc', 'docx', 'ppt', 'pptx']

function sizeLabel(size) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function errorsFromResponse(error) {
  return Object.fromEntries(
    Object.entries(error.response?.data?.errors ?? {}).map(([key, messages]) => [key, messages[0]]),
  )
}

function SelectField({ id, label, value, onChange, options, placeholder, loading, disabled, error, required = false }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">{label}</label>
      <span className="relative block">
        <select
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          disabled={loading || disabled}
          required={required}
          aria-invalid={Boolean(error)}
          className={`min-h-11 w-full appearance-none rounded-xl border bg-white py-2.5 pl-3 pr-9 text-sm text-navy outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10 disabled:cursor-not-allowed disabled:bg-slate-50 ${error ? 'border-rose-300' : 'border-slate-200'}`}
        >
          <option value="">{loading ? `Loading ${label.toLowerCase()}…` : placeholder}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>{option.name}</option>
          ))}
        </select>
        {loading
          ? <LoaderCircle aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-slate-400" />
          : <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />}
      </span>
      {error && <p className="text-xs text-rose-600" role="alert">{error}</p>}
    </div>
  )
}

export function UploadMaterialModal({ onClose, onSuccess }) {
  const { hasRole } = useAuth()
  const isAdmin = hasRole('admin')
  const fileInputRef = useRef(null)
  const [values, setValues] = useState({
    title: '',
    description: '',
    university_id: '',
    programme_id: '',
    course_id: '',
    category_id: '',
    academic_year: '',
    is_premium: false,
  })
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [cataloguesLoading, setCataloguesLoading] = useState(true)
  const [programmesLoading, setProgrammesLoading] = useState(false)
  const [coursesLoading, setCoursesLoading] = useState(false)
  const [catalogueError, setCatalogueError] = useState('')
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([libraryApi.getUniversities(), libraryApi.getCategories()])
      .then(([universityResponse, categoryResponse]) => {
        if (!active) return
        setUniversities(universityResponse.data ?? [])
        setCategories(categoryResponse.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('University and category options could not be loaded.')
      })
      .finally(() => {
        if (active) setCataloguesLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!values.university_id) return undefined
    let active = true
    libraryApi.getProgrammes(values.university_id)
      .then((response) => {
        if (active) setProgrammes(response.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('Programmes could not be loaded for this university.')
      })
      .finally(() => {
        if (active) setProgrammesLoading(false)
      })
    return () => { active = false }
  }, [values.university_id])

  useEffect(() => {
    if (!values.programme_id) return undefined
    let active = true
    libraryApi.getCourses(values.programme_id)
      .then((response) => {
        if (active) setCourses(response.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('Courses could not be loaded for this programme.')
      })
      .finally(() => {
        if (active) setCoursesLoading(false)
      })
    return () => { active = false }
  }, [values.programme_id])

  function updateField(event) {
    const { name, value } = event.target
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')

    if (name === 'university_id') {
      setValues((current) => ({ ...current, university_id: value, programme_id: '', course_id: '' }))
      setProgrammes([])
      setCourses([])
      setProgrammesLoading(Boolean(value))
      setCoursesLoading(false)
      setCatalogueError('')
      return
    }

    if (name === 'programme_id') {
      setValues((current) => ({ ...current, programme_id: value, course_id: '' }))
      setCourses([])
      setCoursesLoading(Boolean(value))
      setCatalogueError('')
      return
    }

    setValues((current) => ({ ...current, [name]: value }))
  }

  function selectFile(selectedFile) {
    if (!selectedFile) return
    const extension = selectedFile.name.split('.').pop()?.toLowerCase()
    if (!acceptedExtensions.includes(extension)) {
      setFile(null)
      setFileError('Choose a PDF, DOC, DOCX, PPT or PPTX file.')
      return
    }
    if (selectedFile.size > maxBytes) {
      setFile(null)
      setFileError('The selected file is larger than 20 MB.')
      return
    }
    setFile(selectedFile)
    setFileError('')
    setErrors((current) => ({ ...current, file: undefined }))
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    selectFile(event.dataTransfer.files?.[0])
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setErrors({})
    if (!file) {
      setFileError('Choose a file to upload.')
      return
    }

    const formData = new FormData()
    formData.set('title', values.title)
    formData.set('description', values.description)
    formData.set('university_id', values.university_id)
    formData.set('programme_id', values.programme_id)
    formData.set('course_id', values.course_id)
    formData.set('category_id', values.category_id)
    formData.set('academic_year', values.academic_year)
    if (isAdmin) formData.set('is_premium', values.is_premium ? '1' : '0')
    formData.set('file', file)

    setSubmitting(true)
    try {
      const response = await libraryApi.submitMaterial(formData)
      onSuccess(response)
    } catch (error) {
      if (error.response?.status === 422) {
        const validationErrors = errorsFromResponse(error)
        setErrors(validationErrors)
        if (validationErrors.file) setFileError(validationErrors.file)
      } else {
        setFormError(error.response?.data?.message ?? 'The material could not be uploaded.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const closeFromBackdrop = (event) => {
    if (event.target === event.currentTarget && !submitting) onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={closeFromBackdrop}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !submitting) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-[26px] bg-white shadow-2xl sm:rounded-[26px]"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
              <UploadCloud aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 id="upload-title" className="text-base font-bold text-navy">Contribute a study resource</h2>
              <p className="mt-0.5 text-xs text-slate-500">Share something useful with your campus community.</p>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            aria-label="Close upload form"
            onClick={onClose}
            disabled={submitting}
            className="grid size-9 shrink-0 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </header>

        <form className="space-y-5 px-5 py-5 sm:px-7 sm:py-6" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700" role="alert">
              <AlertCircle aria-hidden="true" className="size-4 shrink-0" /> {formError}
            </div>
          )}
          {catalogueError && <p className="rounded-xl bg-amber-50 px-3.5 py-3 text-xs text-amber-800" role="alert">{catalogueError}</p>}

          <InputField
            name="title"
            label="Resource title"
            placeholder="e.g. Distributed Systems — Final Exam 2025"
            value={values.title}
            onChange={updateField}
            error={errors.title}
            required
          />

          <div className="space-y-1.5">
            <label htmlFor="description" className="block text-xs font-semibold text-slate-700">
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows="3"
              value={values.description}
              onChange={updateField}
              aria-invalid={Boolean(errors.description)}
              className={`w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-emerald focus:ring-4 focus:ring-emerald/10 ${errors.description ? 'border-rose-300' : 'border-slate-200'}`}
              placeholder="Add helpful context about this resource…"
            />
            {errors.description && <p className="text-xs text-rose-600" role="alert">{errors.description}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              id="university_id"
              label="University"
              value={values.university_id}
              onChange={updateField}
              options={universities}
              placeholder="Select university"
              loading={cataloguesLoading}
              error={errors.university_id}
              required
            />
            <SelectField
              id="programme_id"
              label="Programme"
              value={values.programme_id}
              onChange={updateField}
              options={programmes}
              placeholder={values.university_id ? 'Select programme' : 'Choose university first'}
              loading={programmesLoading}
              disabled={!values.university_id}
              error={errors.programme_id}
            />
            <SelectField
              id="course_id"
              label="Course"
              value={values.course_id}
              onChange={updateField}
              options={courses.map((course) => ({ ...course, name: `${course.code} — ${course.name}` }))}
              placeholder={values.programme_id ? 'Select course' : 'Choose programme first'}
              loading={coursesLoading}
              disabled={!values.programme_id}
              error={errors.course_id}
              required
            />
            <SelectField
              id="category_id"
              label="Resource category"
              value={values.category_id}
              onChange={updateField}
              options={categories}
              placeholder="Select category"
              loading={cataloguesLoading}
              error={errors.category_id}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              name="academic_year"
              label="Academic year"
              placeholder="e.g. 2025/2026"
              value={values.academic_year}
              onChange={updateField}
              error={errors.academic_year}
              hint="Use the year shown on the resource, if known."
            />
            {isAdmin ? (
              <div className="flex items-end">
                <label className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-amber/25 bg-amber/[0.05] px-3.5 py-2.5">
                  <span className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-lg bg-amber/15 text-amber-700"><ShieldCheck aria-hidden="true" className="size-4" /></span>
                    <span><span className="block text-xs font-bold text-slate-800">Premium resource</span><span className="mt-0.5 block text-[10px] text-slate-500">Admin-only setting</span></span>
                  </span>
                  <input
                    type="checkbox"
                    name="is_premium"
                    checked={values.is_premium}
                    onChange={(event) => setValues((current) => ({ ...current, is_premium: event.target.checked }))}
                    className="size-4 accent-emerald"
                    aria-label="Mark as premium"
                  />
                </label>
              </div>
            ) : (
              <div className="flex items-end">
                <div className="flex min-h-12 w-full items-center gap-2 rounded-xl bg-slate-50 px-3.5 text-xs text-slate-500">
                  <BookOpen aria-hidden="true" className="size-4 text-emerald" /> Submitted resources are reviewed before publishing.
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">Resource file</span>
            <label
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`relative flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${dragging ? 'border-emerald bg-emerald/5' : file ? 'border-emerald/40 bg-emerald/[0.03]' : 'border-slate-200 bg-slate-50/60 hover:border-emerald/50 hover:bg-emerald/[0.025]'}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                className="sr-only"
                onChange={(event) => selectFile(event.target.files?.[0])}
                aria-label="Select academic resource file"
              />
              {file ? (
                <>
                  <span className="grid size-11 place-items-center rounded-xl bg-emerald/10 text-emerald"><FileUp aria-hidden="true" className="size-5" /></span>
                  <span className="mt-2 max-w-full truncate text-sm font-bold text-navy">{file.name}</span>
                  <span className="mt-1 text-[11px] text-slate-500">{sizeLabel(file.size)} · Click to replace</span>
                </>
              ) : (
                <>
                  <span className="grid size-11 place-items-center rounded-xl bg-white text-emerald shadow-sm"><UploadCloud aria-hidden="true" className="size-5" /></span>
                  <span className="mt-2 text-sm font-bold text-slate-700">Drop your file here or <span className="text-emerald">browse</span></span>
                  <span className="mt-1 text-[11px] text-slate-500">PDF, DOC, DOCX, PPT or PPTX · Up to 20 MB</span>
                </>
              )}
            </label>
            {(fileError || errors.file) && (
              <p className="flex items-center gap-1.5 text-xs text-rose-600" role="alert">
                <AlertCircle aria-hidden="true" className="size-3.5" /> {fileError || errors.file}
              </p>
            )}
          </div>

          <footer className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={submitting} disabled={cataloguesLoading || !universities.length}>
              <Check aria-hidden="true" className="size-4" /> Submit resource
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}
