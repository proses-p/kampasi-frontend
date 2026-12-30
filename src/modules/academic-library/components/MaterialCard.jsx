import {
  ArrowDownToLine,
  FileSpreadsheet,
  FileText,
  Heart,
  LockKeyhole,
  Presentation,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { libraryApi } from '../../../services/endpoints/libraryApi'
import { PremiumUpgradeModal } from './PremiumUpgradeModal'

function formatFileSize(bytes) {
  const size = Number(bytes)
  if (!Number.isFinite(size) || size <= 0) return 'Size unavailable'
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function formatFileType(material) {
  const extension = material.file_type || material.file_name?.split('.').pop() || 'file'
  return String(extension).replace(/^\./, '').toUpperCase()
}

function isPremiumProfileActive(profile) {
  if (!profile?.is_premium) return false
  if (!profile.premium_expires_at) return true
  const expiry = new Date(profile.premium_expires_at)
  return !Number.isNaN(expiry.getTime()) && expiry > new Date()
}

function statusLabel(status) {
  const labels = {
    pending: 'Awaiting review',
    approved: 'Approved',
    rejected: 'Needs attention',
  }
  return labels[status] ?? status
}

export function MaterialCard({
  material,
  isFavorite = false,
  showFavorite = true,
  onFavoriteChange,
  onNotify,
}) {
  const { user, hasRole, isFreeLaunchMode } = useAuth()
  const [favoritePending, setFavoritePending] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [premiumModalOpen, setPremiumModalOpen] = useState(false)
  const [downloadCount, setDownloadCount] = useState(Number(material.downloads_count ?? 0))
  const isPremium = Boolean(material.is_premium)
  const hasPremiumAccess = isFreeLaunchMode
    || isPremiumProfileActive(user?.student_profile)
    || hasRole('admin')
    || hasRole('contributor')
  const premiumRestricted = isPremium && !isFreeLaunchMode && !hasPremiumAccess
  const canDownload = material.status === 'approved'
  const fileType = formatFileType(material)
  const DocumentIcon = ['PPT', 'PPTX'].includes(fileType)
    ? Presentation
    : ['DOC', 'DOCX'].includes(fileType)
      ? FileSpreadsheet
      : FileText

  async function handleFavorite() {
    setFavoritePending(true)
    try {
      const response = await libraryApi.toggleFavorite(material.id)
      onFavoriteChange?.(material.id, response.favorited)
      onNotify?.(response.message || (response.favorited ? 'Saved to your favorites.' : 'Removed from favorites.'))
    } catch (error) {
      onNotify?.(error.response?.data?.message ?? 'Could not update your saved materials.', 'error')
    } finally {
      setFavoritePending(false)
    }
  }

  async function handleDownload() {
    if (premiumRestricted) {
      setPremiumModalOpen(true)
      return
    }

    setDownloading(true)
    try {
      const result = await libraryApi.downloadMaterial(material.id, material.file_name || material.title)
      setDownloadCount((count) => count + 1)
      onNotify?.(`Download started: ${result.fileName}`)
    } catch (error) {
      if (!isFreeLaunchMode && (error.code === 'PREMIUM_REQUIRED' || error.response?.status === 403 && isPremium)) {
        setPremiumModalOpen(true)
      } else {
        onNotify?.(error.message || 'The material could not be downloaded.', 'error')
      }
    } finally {
      setDownloading(false)
    }
  }

  const courseLabel = material.course
    ? `${material.course.code} — ${material.course.name}`
    : material.category?.name || 'Academic resource'

  return (
    <>
      <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald/25 hover:shadow-lg hover:shadow-navy/5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-emerald/10 group-hover:text-emerald">
              <DocumentIcon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-slate-100 px-1.5 py-1 text-[9px] font-extrabold tracking-wide text-slate-600">{fileType}</span>
                <span className="text-[10px] font-medium text-slate-400">{formatFileSize(material.file_size)}</span>
              </div>
              <p className="mt-1 truncate text-[10px] text-slate-400">{material.file_name}</p>
            </div>
          </div>
          {showFavorite && material.status === 'approved' && (
            <button
              type="button"
              onClick={handleFavorite}
              disabled={favoritePending}
              aria-label={isFavorite ? `Remove ${material.title} from favorites` : `Save ${material.title} to favorites`}
              aria-pressed={isFavorite}
              className={`grid size-9 shrink-0 place-items-center rounded-xl transition disabled:opacity-50 ${isFavorite ? 'bg-rose-50 text-rose-500' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-500'}`}
            >
              <Heart aria-hidden="true" className={`size-[18px] ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {isPremium && !isFreeLaunchMode ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber/15 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-amber-800">
              <Sparkles aria-hidden="true" className="size-3" /> Premium
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-emerald">
              <ShieldCheck aria-hidden="true" className="size-3" /> Free
            </span>
          )}
          {material.status && material.status !== 'approved' && (
            <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${material.status === 'rejected' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
              {statusLabel(material.status)}
            </span>
          )}
          {premiumRestricted && material.status === 'approved' && (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-amber-800">
              <LockKeyhole aria-hidden="true" className="size-3" /> Locked
            </span>
          )}
        </div>

        <h2 className="mt-3 line-clamp-2 min-h-12 text-[15px] font-bold leading-6 tracking-tight text-navy">{material.title}</h2>
        <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-600">{courseLabel}</p>
        {material.description && (
          <p className="mt-2 line-clamp-2 min-h-10 text-[11px] leading-5 text-slate-500">{material.description}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-[10px] font-medium text-slate-500">
          {material.university?.short_name && <span className="rounded-md bg-slate-50 px-1.5 py-1 font-bold text-slate-600">{material.university.short_name}</span>}
          {material.academic_year && <span>Academic year {material.academic_year}</span>}
          <span>{downloadCount.toLocaleString()} downloads</span>
        </div>

        <div className="mt-auto pt-4">
          {canDownload ? (
            <Button
              type="button"
              onClick={handleDownload}
              loading={downloading}
              variant={premiumRestricted ? 'secondary' : 'primary'}
              className={`w-full ${premiumRestricted ? 'border-amber/30 text-amber-800 hover:bg-amber/5' : ''}`}
            >
              {premiumRestricted
                ? <><LockKeyhole aria-hidden="true" className="size-4" /> Upgrade to download</>
                : <><ArrowDownToLine aria-hidden="true" className="size-4" /> Download material</>}
            </Button>
          ) : (
            <div className="flex min-h-11 items-center justify-center rounded-xl bg-slate-50 text-xs font-semibold text-slate-500">
              {material.status === 'rejected' ? 'Review your submission details' : 'Available after approval'}
            </div>
          )}
        </div>
      </article>

      <PremiumUpgradeModal open={premiumModalOpen} onClose={() => setPremiumModalOpen(false)} />
    </>
  )
}
