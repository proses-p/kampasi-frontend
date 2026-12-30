import { BookOpen, ChevronDown, LoaderCircle, RotateCcw, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { libraryApi } from '../../../services/endpoints/libraryApi'

const categoryNames = [
  'Past Examination Papers',
  'Lecture Notes',
  'Study Guides',
  'Reference Documents',
]

function SelectFilter({ label, value, onChange, disabled, loading, options, placeholder }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[11px] font-semibold text-slate-600">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={onChange}
          disabled={disabled || loading}
          className="min-h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        >
          <option value="">{loading ? `Loading ${label.toLowerCase()}…` : placeholder}</option>
          {options.map((option) => (
            <option value={option.id} key={option.id}>{option.name}</option>
          ))}
        </select>
        {loading
          ? <LoaderCircle aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 animate-spin text-slate-400" />
          : <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />}
      </span>
    </label>
  )
}

export function LibraryFilters({ onChange, initialFilters = {} }) {
  const [searchText, setSearchText] = useState(initialFilters.search ?? '')
  const [selectedCategory, setSelectedCategory] = useState(String(initialFilters.category_id ?? ''))
  const [universityId, setUniversityId] = useState(String(initialFilters.university_id ?? ''))
  const [programmeId, setProgrammeId] = useState(String(initialFilters.programme_id ?? ''))
  const [courseId, setCourseId] = useState(String(initialFilters.course_id ?? ''))
  const [academicYear, setAcademicYear] = useState(initialFilters.academic_year ?? '')
  const [yearOfStudy, setYearOfStudy] = useState(String(initialFilters.year_of_study ?? ''))
  const [freeOnly, setFreeOnly] = useState(initialFilters.is_premium === false || initialFilters.is_premium === '0')
  const [categories, setCategories] = useState([])
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [courses, setCourses] = useState([])
  const [programmesLoading, setProgrammesLoading] = useState(Boolean(initialFilters.university_id))
  const [coursesLoading, setCoursesLoading] = useState(Boolean(initialFilters.programme_id))
  const [catalogueError, setCatalogueError] = useState('')
  const lastEmittedSearch = useRef('')

  useEffect(() => {
    let active = true
    libraryApi.getCategories()
      .then((response) => {
        if (active) setCategories(response.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('Some library filters could not be loaded.')
      })
    libraryApi.getUniversities()
      .then((response) => {
        if (active) setUniversities(response.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('University filters could not be loaded.')
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const nextSearch = searchText.trim()
    if (nextSearch === lastEmittedSearch.current) return undefined
    const timer = window.setTimeout(() => {
      lastEmittedSearch.current = nextSearch
      onChange({ search: nextSearch })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchText, onChange])

  useEffect(() => {
    if (!universityId) return undefined
    let active = true
    libraryApi.getProgrammes(universityId)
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
  }, [universityId])

  useEffect(() => {
    if (!programmeId) return undefined
    let active = true
    libraryApi.getCourses(programmeId)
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
  }, [programmeId])

  function chooseCategory(name) {
    const category = categories.find((item) => item.name === name)
    const next = category?.id === selectedCategory ? '' : category?.id ?? ''
    setSelectedCategory(next)
    onChange({ category_id: next })
  }

  function chooseUniversity(event) {
    const value = event.target.value
    setUniversityId(value)
    setProgrammeId('')
    setCourseId('')
    setProgrammes([])
    setCourses([])
    setProgrammesLoading(Boolean(value))
    setCoursesLoading(false)
    setCatalogueError('')
    onChange({ university_id: value, programme_id: '', course_id: '' })
  }

  function chooseProgramme(event) {
    const value = event.target.value
    setProgrammeId(value)
    setCourseId('')
    setCourses([])
    setCoursesLoading(Boolean(value))
    setCatalogueError('')
    onChange({ programme_id: value, course_id: '' })
  }

  function resetFilters() {
    setSearchText('')
    setSelectedCategory('')
    setUniversityId('')
    setProgrammeId('')
    setCourseId('')
    setAcademicYear('')
    setYearOfStudy('')
    setFreeOnly(false)
    setProgrammes([])
    setCourses([])
    setProgrammesLoading(false)
    setCoursesLoading(false)
    setCatalogueError('')
    onChange({
      search: '',
      category_id: '',
      university_id: '',
      programme_id: '',
      course_id: '',
      academic_year: '',
      year_of_study: '',
      is_premium: '',
    })
  }

  const categoryTabs = [
    { name: 'All', id: '' },
    ...categoryNames.map((name) => ({
      name,
      id: categories.find((category) => category.name === name)?.id ?? '',
    })),
  ]
  const currentYear = new Date().getFullYear()
  const academicYears = Array.from({ length: 7 }, (_, index) => `${currentYear - index}/${currentYear - index + 1}`)

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Filter academic materials">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <label htmlFor="library-search" className="sr-only">Search academic materials</label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="library-search"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search papers, notes or topics…"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-emerald focus:bg-white focus:ring-4 focus:ring-emerald/10"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Material price filter">
              <button
                type="button"
                aria-pressed={!freeOnly}
                onClick={() => {
                  setFreeOnly(false)
                  onChange({ is_premium: '' })
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${!freeOnly ? 'bg-white text-navy shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                All materials
              </button>
              <button
                type="button"
                aria-pressed={freeOnly}
                onClick={() => {
                  setFreeOnly(true)
                  onChange({ is_premium: false })
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${freeOnly ? 'bg-white text-emerald shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Free only
              </button>
            </div>
            <button type="button" onClick={resetFilters} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-navy">
              <RotateCcw aria-hidden="true" className="size-3.5" /> Reset filters
            </button>
          </div>
        </div>

        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Material category">
          {categoryTabs.map(({ name, id }) => {
            const active = name === 'All' ? !selectedCategory : String(selectedCategory) === String(id) && Boolean(id)
            return (
              <button
                type="button"
                role="tab"
                aria-selected={active}
                key={name}
                onClick={() => name === 'All' ? (setSelectedCategory(''), onChange({ category_id: '' })) : chooseCategory(name)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${active ? 'border-navy bg-navy text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald/40 hover:text-emerald'}`}
              >
                {name}
              </button>
            )
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SelectFilter
            label="University"
            value={universityId}
            onChange={chooseUniversity}
            options={universities}
            placeholder="All universities"
          />
          <SelectFilter
            label="Programme"
            value={programmeId}
            onChange={chooseProgramme}
            options={programmes}
            placeholder="All programmes"
            disabled={!universityId}
            loading={programmesLoading}
          />
          <SelectFilter
            label="Course"
            value={courseId}
            onChange={(event) => {
              const value = event.target.value
              setCourseId(value)
              onChange({ course_id: value })
            }}
            options={courses.map((course) => ({ ...course, name: `${course.code} — ${course.name}` }))}
            placeholder="All courses"
            disabled={!programmeId}
            loading={coursesLoading}
          />
          <SelectFilter
            label="Year of study"
            value={yearOfStudy}
            onChange={(event) => {
              const value = event.target.value
              setYearOfStudy(value)
              onChange({ year_of_study: value })
            }}
            options={[1, 2, 3, 4, 5].map((year) => ({ id: year, name: `Year ${year}` }))}
            placeholder="All years"
          />
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[11px] font-semibold text-slate-600">Academic year</span>
            <span className="relative block">
              <select
                value={academicYear}
                onChange={(event) => {
                  setAcademicYear(event.target.value)
                  onChange({ academic_year: event.target.value })
                }}
                className="min-h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3 pr-9 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10"
              >
                <option value="">All academic years</option>
                {academicYears.map((year) => <option value={year} key={year}>{year}</option>)}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
            </span>
          </label>
        </div>
        {catalogueError && (
          <p className="flex items-center gap-2 text-xs text-rose-600" role="status">
            <BookOpen aria-hidden="true" className="size-3.5" /> {catalogueError}
          </p>
        )}
      </div>
    </section>
  )
}
