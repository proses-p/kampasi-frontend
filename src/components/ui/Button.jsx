import { LoaderCircle } from 'lucide-react'

const variants = {
  primary: 'bg-emerald text-white shadow-sm hover:bg-teal-700 focus-visible:ring-emerald',
  secondary: 'border border-line bg-white text-navy hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-navy',
  dark: 'bg-navy text-white hover:bg-slate-800',
}

export function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] ?? variants.primary} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </button>
  )
}
