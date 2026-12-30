import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export function LibraryToast({ toast, onDismiss }) {
  if (!toast) return null
  const isError = toast.type === 'error'

  return (
    <div
      className={`fixed right-4 top-20 z-[70] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-xl sm:right-7 ${isError ? 'border-rose-200 bg-white text-rose-700' : 'border-emerald/20 bg-white text-slate-800'}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      {isError
        ? <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-rose-500" />
        : <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald" />}
      <p className="max-w-sm text-sm font-medium leading-5">{toast.message}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss message" className="ml-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
