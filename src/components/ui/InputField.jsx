import { AlertCircle } from 'lucide-react'

export function InputField({
  id,
  name,
  label,
  error,
  hint,
  leading,
  trailing,
  className = '',
  ...inputProps
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id ?? name} className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      <div className={`flex min-h-12 items-center gap-3 rounded-xl border bg-white px-3.5 transition focus-within:border-emerald focus-within:ring-4 focus-within:ring-emerald/10 ${error ? 'border-rose-300' : 'border-slate-200'} ${className}`}>
        {leading && <span className="shrink-0 text-slate-400">{leading}</span>}
        <input
          id={id ?? name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id ?? name}-error` : hint ? `${id ?? name}-hint` : undefined}
          className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm text-navy outline-none placeholder:text-slate-400 focus:ring-0"
          {...inputProps}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${id ?? name}-error`} className="flex items-center gap-1.5 text-xs font-medium text-rose-600" role="alert">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id ?? name}-hint`} className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}
