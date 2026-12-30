import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { getDefaultRoute, isContributorStudentView } from './roleRouting'

function RouteLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-offwhite" aria-label="Loading your account">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <span className="size-5 animate-spin rounded-full border-2 border-emerald/20 border-t-emerald" />
        <span className="text-sm font-medium text-slate-600">Getting your campus ready…</span>
      </div>
    </main>
  )
}

export function ProtectedRoute({
  children,
  guestOnly = false,
  requiredRole,
  excludedRole,
  contributorDefault = false,
}) {
  const { user, token, loading, hasRole } = useAuth()
  const location = useLocation()
  const authenticated = Boolean(token && user)

  if (loading) return <RouteLoading />
  if (guestOnly && authenticated) return <Navigate to={getDefaultRoute(user)} replace />
  if (!guestOnly && !authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (location.pathname === '/dashboard' && hasRole('admin') && !hasRole('student')) {
    return <Navigate to="/admin/overview" replace />
  }
  if (
    contributorDefault
    && hasRole('contributor')
    && !hasRole('admin')
    && !isContributorStudentView(user, location.search)
    && !location.pathname.startsWith('/contributor/')
    && location.pathname !== '/profile'
  ) {
    return <Navigate to="/contributor/dashboard" replace />
  }
  if (excludedRole && hasRole(excludedRole)) return <Navigate to={getDefaultRoute(user)} replace />
  if (requiredRole && !hasRole(requiredRole)) return <Navigate to={getDefaultRoute(user)} replace />
  return children ?? <Outlet />
}
