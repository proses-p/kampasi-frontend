import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FilePlus2,
  FolderOpen,
  Heart,
  LibraryBig,
  SearchX,
  UploadCloud,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { libraryApi } from '../../../services/endpoints/libraryApi'
import { LibraryFilters } from '../components/LibraryFilters'
import { LibraryToast } from '../components/LibraryToast'
import { MaterialCard } from '../components/MaterialCard'
import { MaterialGridSkeleton } from '../components/MaterialGridSkeleton'
import { UploadMaterialModal } from '../components/UploadMaterialModal'
import { useLibraryToast } from '../hooks/useLibraryToast'

const pageSize = 12

const emptyFilters = {
  search: '',
  category_id: '',
  university_id: '',
  programme_id: '',
  course_id: '',
  academic_year: '',
  year_of_study: '',
  is_premium: '',
}

const tabs = [
  { id: 'browse', label: 'Browse Library', icon: BookOpen },
  { id: 'favorites', label: 'Saved Favorites', icon: Heart },
  { id: 'submissions', label: 'My Submissions', icon: FilePlus2 },
]

function compactFilters(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
}

function EmptyState({ tab, hasFilters }) {
  const content = {
    browse: {
      icon: SearchX,
      title: hasFilters ? 'No resources match those filters' : 'Your library is ready to grow',
      description: hasFilters
        ? 'Try a different keyword or reset your filters to explore all available resources.'
        : 'No approved study resources are available yet. Check back soon for papers, notes and guides.',
    },
    favorites: {
      icon: Heart,
      title: 'No saved resources yet',
      description: 'Tap the heart on a resource to keep it close and find it here later.',
    },
    submissions: {
      icon: FolderOpen,
      title: 'No submissions yet',
      description: 'Resources you contribute to the library will appear here with their review status.',
    },
  }[tab]
  const Icon = content.icon

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-4 text-base font-bold text-navy">{content.title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{content.description}</p>
    </div>
  )
}

function Pagination({ pageData, onPageChange }) {
  if (!pageData || pageData.last_page <= 1) return null
  const firstItem = pageData.from ?? 0
  const lastItem = pageData.to ?? 0

  return (
    <nav aria-label="Library pagination" className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row">
      <p className="text-xs text-slate-500">
        Showing <span className="font-bold text-slate-700">{firstItem}–{lastItem}</span> of{' '}
        <span className="font-bold text-slate-700">{pageData.total}</span> resources
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={pageData.current_page <= 1}
          onClick={() => onPageChange(pageData.current_page - 1)}
          className="min-h-10 px-3 text-xs"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" /> Previous
        </Button>
        <span aria-current="page" className="px-2 text-xs font-semibold text-slate-600">
          Page {pageData.current_page} of {pageData.last_page}
        </span>
        <Button
          type="button"
          variant="secondary"
          disabled={pageData.current_page >= pageData.last_page}
          onClick={() => onPageChange(pageData.current_page + 1)}
          className="min-h-10 px-3 text-xs"
        >
          Next <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    </nav>
  )
}

export function LibraryPage() {
  const { user, hasRole } = useAuth()
  const canContribute = hasRole('contributor') || hasRole('admin')
  const studentProfile = user?.student_profile
  const currentYear = studentProfile?.current_year_of_study
  const hasStudentStudyContext = hasRole('student')
    && Boolean(studentProfile?.university_id && studentProfile?.programme_id && currentYear)
  const [activeTab, setActiveTab] = useState('browse')
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters,
    ...(hasRole('student') && studentProfile?.university_id
      ? { university_id: String(studentProfile.university_id) }
      : {}),
    ...(hasRole('student') && studentProfile?.programme_id
      ? { programme_id: String(studentProfile.programme_id) }
      : {}),
    ...(hasRole('student') && currentYear
      ? { year_of_study: String(currentYear) }
      : {}),
  }))
  const [autoMatch, setAutoMatch] = useState(hasStudentStudyContext)
  const [filterResetKey, setFilterResetKey] = useState(0)
  const [page, setPage] = useState(1)
  const [retryCount, setRetryCount] = useState(0)
  const [pageData, setPageData] = useState(null)
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [favoriteIds, setFavoriteIds] = useState(() => new Set())
  const [uploadOpen, setUploadOpen] = useState(false)
  const { toast, showToast, dismissToast } = useLibraryToast()

  const handleFiltersChange = useCallback((patch) => {
    setLoading(true)
    setLoadError('')
    setFilters((current) => ({ ...current, ...patch }))
    if (['university_id', 'programme_id', 'year_of_study'].some((key) => Object.hasOwn(patch, key))) {
      setAutoMatch(false)
    }
    setPage(1)
  }, [])

  useEffect(() => {
    let active = true
    libraryApi.getFavorites()
      .then((response) => {
        if (active) setFavoriteIds(new Set((response.data ?? []).map((item) => String(item.id))))
      })
      .catch(() => {
        if (active) showToast('Saved status could not be loaded. You can still update favorites.', 'error')
      })
    return () => { active = false }
  }, [showToast])

  useEffect(() => {
    const controller = new AbortController()
    const params = { page, per_page: pageSize }
    const materialFilters = {
      ...filters,
      auto_match: autoMatch ? 1 : 0,
    }
    const request = activeTab === 'favorites'
      ? libraryApi.getFavorites(params, { signal: controller.signal })
      : activeTab === 'submissions'
        ? libraryApi.getMySubmissions(params, { signal: controller.signal })
        : libraryApi.getMaterials({ ...compactFilters(materialFilters), ...params }, { signal: controller.signal })

    request
      .then((response) => {
        if (!controller.signal.aborted) {
          setLoadError('')
          setPageData(response)
          setMaterials(response.data ?? [])
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoadError(error.response?.data?.message ?? 'The library could not be loaded. Please try again.')
          setPageData(null)
          setMaterials([])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [activeTab, autoMatch, filters, page, retryCount])

  function changeTab(nextTab) {
    if (nextTab === activeTab) return
    setLoading(true)
    setLoadError('')
    setActiveTab(nextTab)
    setPage(1)
  }

  function changePage(nextPage) {
    setLoading(true)
    setLoadError('')
    setPage(nextPage)
  }

  function retryLoading() {
    setLoadError('')
    setLoading(true)
    setRetryCount((current) => current + 1)
  }

  function showAllCoursesAndYears() {
    setAutoMatch(false)
    setFilters({ ...emptyFilters })
    setFilterResetKey((current) => current + 1)
    setPage(1)
    setLoadError('')
    setLoading(true)
  }

  function updateFavorite(id, favorited) {
    setFavoriteIds((current) => {
      const next = new Set(current)
      if (favorited) next.add(String(id))
      else next.delete(String(id))
      return next
    })
    if (activeTab === 'favorites' && !favorited) {
      const remaining = materials.filter((material) => material.id !== id)
      setMaterials(remaining)
      setPageData((current) => current ? {
        ...current,
        total: Math.max(0, current.total - 1),
        to: Math.max(0, (current.to ?? 0) - 1),
      } : current)
      if (remaining.length === 0 && page > 1) {
        setLoading(true)
        setPage((current) => current - 1)
      }
    }
  }

  function handleUploadSuccess(response) {
    showToast(response.message ?? 'Your material was uploaded successfully.')
    setUploadOpen(false)
    setLoading(true)
    setActiveTab('submissions')
    setPage(1)
    setRetryCount((current) => current + 1)
  }

  const visibleTabs = tabs.filter((tab) => tab.id !== 'submissions' || canContribute)
  const hasFilters = Object.entries(filters).some(([key, value]) => key !== 'is_premium' ? value !== '' : value === false)

  return (
    <div className="space-y-6">
      <LibraryToast toast={toast} onDismiss={dismissToast} />
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald">
            <LibraryBig aria-hidden="true" className="size-3.5" /> Kampasi learning hub
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">Academic Library</h2>
          <p className="mt-1 text-sm text-slate-500">Past papers, lecture notes &amp; study guides</p>
        </div>
        {canContribute && (
          <Button type="button" onClick={() => setUploadOpen(true)} className="w-full sm:w-auto">
            <UploadCloud aria-hidden="true" className="size-4" /> Upload Material
          </Button>
        )}
      </header>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Library sections">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            key={id}
            onClick={() => changeTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-semibold transition sm:px-4 ${activeTab === id ? 'border-emerald text-emerald' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Icon aria-hidden="true" className="size-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'browse' && (
        <LibraryFilters
          key={filterResetKey}
          initialFilters={filters}
          onChange={handleFiltersChange}
        />
      )}

      {activeTab === 'browse' && autoMatch && studentProfile?.programme?.name && currentYear && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald/20 bg-emerald/[0.04] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-slate-700">
            <BookOpen aria-hidden="true" className="mr-2 inline size-4 text-emerald" />
            Showing materials for <strong className="font-bold text-navy">{studentProfile.programme.name} — Year {currentYear}</strong>
          </p>
          <Button type="button" variant="secondary" onClick={showAllCoursesAndYears} className="min-h-9 w-full px-3 text-xs sm:w-auto">
            Show All Courses &amp; Years
          </Button>
        </div>
      )}

      {loadError ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-8 text-center" role="alert">
          <p className="text-sm font-semibold text-rose-800">{loadError}</p>
          <Button type="button" variant="secondary" className="mt-4" onClick={retryLoading}>
            Try again
          </Button>
        </div>
      ) : loading ? (
        <MaterialGridSkeleton />
      ) : materials.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {materials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                isFavorite={favoriteIds.has(String(material.id))}
                showFavorite={activeTab !== 'submissions'}
                onFavoriteChange={updateFavorite}
                onNotify={showToast}
              />
            ))}
          </div>
          <Pagination pageData={pageData} onPageChange={changePage} />
        </>
      ) : (
        <EmptyState
          tab={activeTab}
          hasFilters={activeTab === 'browse' && hasFilters}
        />
      )}

      {uploadOpen && (
        <UploadMaterialModal
          onClose={() => setUploadOpen(false)}
          onSuccess={handleUploadSuccess}
          onNotify={showToast}
        />
      )}
    </div>
  )
}
