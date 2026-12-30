import { ChevronDown, LogOut, Settings2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'K'
}

export function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    setError('')
    try {
      await logout()
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Signed out locally. The server session could not be reached.')
    } finally {
      setLoggingOut(false)
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label="Open account menu"
        className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-slate-100"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-navy text-xs font-bold text-white ring-2 ring-white">
          {initials(user?.name)}
        </span>
        <span className="hidden max-w-28 text-left sm:block">
          <span className="block truncate text-xs font-bold text-slate-800">{user?.name}</span>
          <span className="mt-0.5 block truncate text-[10px] text-slate-500">{user?.email}</span>
        </span>
        <ChevronDown aria-hidden="true" className="hidden size-4 text-slate-400 sm:block" />
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-navy/10">
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="truncate text-sm font-bold text-navy">{user?.name}</p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          {error && <p className="px-3 py-2 text-xs text-rose-600" role="alert">{error}</p>}
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <UserRound aria-hidden="true" className="size-4 text-slate-400" /> Profile & settings
          </Link>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Settings2 aria-hidden="true" className="size-4 text-slate-400" /> Account preferences
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          >
            <LogOut aria-hidden="true" className="size-4" />
            {loggingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  )
}
