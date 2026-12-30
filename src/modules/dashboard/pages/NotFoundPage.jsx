import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'

export function NotFoundPage() {
  const { user, loading } = useAuth()
  const target = user ? '/dashboard' : '/login'

  return (
    <main className="grid min-h-screen place-items-center bg-offwhite px-5 py-12">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald/10 text-emerald">
          <Compass aria-hidden="true" className="size-8" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald">404 · Page not found</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy">Looks like you took a detour.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">The page you’re looking for may have moved or isn’t part of Kampasi yet.</p>
        <Link to={target} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800">
          <ArrowLeft aria-hidden="true" className="size-4" /> {loading ? 'Back to Kampasi' : user ? 'Back to dashboard' : 'Sign in'}
        </Link>
      </div>
    </main>
  )
}
