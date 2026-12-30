import {
  BookOpen,
  BriefcaseBusiness,
  ChefHat,
  ChevronRight,
  CircleDollarSign,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Palette,
  School,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '../../components/shared/Brand'
import { NotificationMenu } from '../../components/shared/NotificationMenu'
import { UserMenu } from '../../components/shared/UserMenu'
import { useAuth } from '../../hooks/useAuth'
import { usePaymentCheckout } from '../../modules/payments/usePaymentCheckout'
import { isContributorStudentView, setContributorStudentView } from '../routes/roleRouting'

const primaryNavigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Academic Library', path: '/library', icon: BookOpen },
  { label: 'Academic Assistance', path: '/assistance', icon: GraduationCap },
  { label: 'Creative Studio', path: '/studio', icon: Palette },
  { label: 'Food Marketplace', path: '/food', icon: ChefHat },
  { label: 'My Payments', path: '/payments', icon: CircleDollarSign },
  { label: 'Profile & Settings', path: '/profile', icon: UserRound },
]

const workspaceRoles = [
  { role: 'contributor', label: 'Contributor Operations', path: '/contributor/dashboard' },
  { role: 'academic_expert', label: 'Expert workspace', slug: 'academic-expert' },
  { role: 'designer', label: 'Designer workspace', slug: 'designer' },
  { role: 'vendor', label: 'Vendor workspace', slug: 'vendor' },
]

const administrationNavigation = [
  { label: 'Executive Overview', path: '/admin/overview', icon: LayoutDashboard, end: true },
  { label: 'Library Moderation', path: '/admin/library', icon: BookOpen },
  { label: 'Services & Providers', path: '/admin/services', icon: BriefcaseBusiness },
  { label: 'Food & Vendors', path: '/admin/overview?tab=vendors', icon: ChefHat },
  { label: 'Payments & Commissions', path: '/admin/overview?tab=payments', icon: WalletCards },
  { label: 'Users & Universities', path: '/admin/users', icon: UsersRound },
]

const contributorNavigation = [
  { label: 'Operations Overview', path: '/contributor/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Academic Materials', path: '/contributor/materials', icon: Upload },
  { label: 'Universities & Courses', path: '/contributor/academics', icon: School },
  { label: 'Vendor Onboarding', path: '/contributor/vendors', icon: Store },
  { label: 'Profile & Settings', path: '/profile', icon: UserRound },
]

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/library': 'Academic Library',
  '/admin/library': 'Library moderation',
  '/admin/services': 'Services management',
  '/admin/overview': 'Admin overview',
  '/admin/users': 'Users & Universities',
  '/contributor/dashboard': 'Operations Overview',
  '/contributor/materials': 'Academic Materials',
  '/contributor/academics': 'Universities & Courses',
  '/contributor/vendors': 'Vendor Onboarding',
  '/assistance': 'Academic Assistance',
  '/studio': 'Creative Studio',
  '/workspace/provider': 'Provider workspace',
  '/food': 'Food Marketplace',
  '/payments': 'My Payments',
  '/profile': 'Profile & Settings',
}

function UniversityBadge({ university, isAdmin, isContributor }) {
  return (
    <div className="mx-3 mt-6 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber">
          {isAdmin ? <ShieldCheck aria-hidden="true" className="size-[18px]" /> : isContributor ? <BriefcaseBusiness aria-hidden="true" className="size-[18px]" /> : <GraduationCap aria-hidden="true" className="size-[18px]" />}
        </span>
        <span className="min-w-0">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">{isAdmin ? 'ADMIN CONTROL CENTER' : isContributor ? 'CONTRIBUTOR PORTAL' : 'Your campus'}</span>
          <span className="mt-1 block truncate text-xs font-bold text-white">{isAdmin ? 'System Administrator' : isContributor ? 'Content & Campus Ops' : university || 'University profile'}</span>
        </span>
      </div>
    </div>
  )
}

function SidebarContent({ closeMenu }) {
  const { user, hasRole } = useAuth()
  const location = useLocation()
  const isAdmin = hasRole('admin') && !hasRole('student')
  const isStudent = hasRole('student')
  const isDualRoleContributor = hasRole('contributor') && isStudent && !hasRole('admin')
  const isStudentView = isDualRoleContributor && isContributorStudentView(user, location.search)
  const isContributorWorkspace = hasRole('contributor')
    && !hasRole('admin')
    && (!isStudent || !isStudentView || location.pathname.startsWith('/contributor/'))
  const university = user?.student_profile?.university?.name
  const roles = workspaceRoles.filter(({ role }) => hasRole(role))
  const canProvideServices = hasRole('academic_expert') || hasRole('designer')
  const showWorkspaces = isStudent && (roles.length > 0 || canProvideServices)

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[76px] items-center justify-between px-5">
        <Brand light to={isAdmin ? '/admin/overview' : isContributorWorkspace ? '/contributor/dashboard' : '/dashboard'} />
        {closeMenu && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={closeMenu}
            className="grid size-9 place-items-center rounded-xl text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="size-5" />
          </button>
        )}
      </div>
      <UniversityBadge university={university} isAdmin={isAdmin} isContributor={isContributorWorkspace} />
      {isAdmin ? (
        <nav aria-label="Administration" className="mt-7 flex-1 space-y-1 px-3">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Administration</p>
          {administrationNavigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={closeMenu}
              className={() => {
                const tab = new URLSearchParams(location.search).get('tab')
                const isTabLink = path.includes('?tab=')
                const active = isTabLink
                  ? location.pathname === '/admin/overview' && location.search === path.slice('/admin/overview'.length)
                  : location.pathname === path && !(path === '/admin/overview' && ['vendors', 'payments'].includes(tab))
                return `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${active ? 'bg-emerald text-white shadow-lg shadow-emerald/15' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}`
              }}
            >
              <Icon aria-hidden="true" className="size-[18px] shrink-0 opacity-85" />
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-0 transition group-hover:opacity-60" />
            </NavLink>
          ))}
        </nav>
      ) : isContributorWorkspace ? (
        <nav aria-label="Contributor operations" className="mt-7 flex-1 space-y-1 px-3">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Contributor operations</p>
          {contributorNavigation.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={() => {
                if (isDualRoleContributor) setContributorStudentView(user.id, false)
                closeMenu?.()
              }}
              className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${isActive ? 'bg-emerald text-white shadow-lg shadow-emerald/15' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}`}
            >
              <Icon aria-hidden="true" className="size-[18px] shrink-0 opacity-85" />
              <span className="flex-1">{label}</span>
              <ChevronRight aria-hidden="true" className="size-3.5 opacity-0 transition group-hover:opacity-60" />
            </NavLink>
          ))}
        </nav>
      ) : isStudent ? (
        <>
          <nav aria-label="Campus services" className="mt-7 flex-1 space-y-1 px-3">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Campus services</p>
            {primaryNavigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={hasRole('contributor') ? `${path}?view=student` : path}
                end={path === '/dashboard'}
                onClick={() => {
                  if (isDualRoleContributor) setContributorStudentView(user.id, true)
                  closeMenu?.()
                }}
                className={({ isActive }) => `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${isActive ? 'bg-emerald text-white shadow-lg shadow-emerald/15' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}`}
              >
                <Icon aria-hidden="true" className="size-[18px] shrink-0 opacity-85" />
                <span className="flex-1">{label}</span>
                <ChevronRight aria-hidden="true" className="size-3.5 opacity-0 transition group-hover:opacity-60" />
              </NavLink>
            ))}
          </nav>
          {showWorkspaces && (
            <div className="border-t border-white/10 px-3 py-5">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Workspaces</p>
              {roles.map(({ role, label, slug, path }) => (
                <NavLink
                  key={role}
                  to={path ?? `/workspace/${slug}`}
                  onClick={closeMenu}
                  className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <BriefcaseBusiness aria-hidden="true" className="size-4 text-emerald-300" />
                  {label}
                </NavLink>
              ))}
              {canProvideServices && (
                <NavLink
                  to="/workspace/provider"
                  onClick={closeMenu}
                  className="flex min-h-10 items-center gap-3 rounded-xl px-3 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <BriefcaseBusiness aria-hidden="true" className="size-4 text-emerald-300" />
                  Provider workspace
                </NavLink>
              )}
            </div>
          )}
        </>
      ) : (
        <nav aria-label="Workspace navigation" className="mt-7 flex-1 space-y-1 px-3">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Workspaces</p>
          {canProvideServices && <NavLink to="/workspace/provider" onClick={closeMenu} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-slate-300 hover:bg-white/[0.07] hover:text-white"><BriefcaseBusiness aria-hidden="true" className="size-[18px]" />Provider workspace</NavLink>}
          {hasRole('vendor') && <NavLink to="/workspace/vendor" onClick={closeMenu} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium text-slate-300 hover:bg-white/[0.07] hover:text-white"><ChefHat aria-hidden="true" className="size-[18px]" />Vendor workspace</NavLink>}
        </nav>
      )}

      {isContributorWorkspace && isStudent ? (
        <Link to="/dashboard?view=student" onClick={() => { setContributorStudentView(user.id, true); closeMenu?.() }} className="mx-3 mb-4 flex min-h-10 items-center justify-center rounded-xl border border-white/15 px-3 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.07] hover:text-white">
          Switch to Student View
        </Link>
      ) : isStudent && hasRole('contributor') && !hasRole('admin') ? (
        <Link to="/contributor/dashboard" onClick={() => { setContributorStudentView(user.id, false); closeMenu?.() }} className="mx-3 mb-4 flex min-h-10 items-center justify-center rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy">
          Contributor Operations
        </Link>
      ) : isAdmin ? (
        <NavLink to="/profile" onClick={closeMenu} className={({ isActive }) => `mx-3 mb-4 flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold transition ${isActive ? 'bg-emerald text-white' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'}`}>
          <UserRound aria-hidden="true" className="size-4" /> Account Settings
        </NavLink>
      ) : isStudent ? (
        <div className="mx-3 mb-4 rounded-2xl bg-gradient-to-br from-emerald/20 to-white/[0.04] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span className="grid size-7 place-items-center rounded-lg bg-amber/20 text-amber"><FileText className="size-4" /></span>
            Need a hand?
          </div>
          <p className="mt-2 text-[11px] leading-5 text-slate-300">Explore campus services built around your student life.</p>
          <Link to="/assistance" onClick={closeMenu} className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-200 hover:text-white">
            Explore services <ChevronRight className="size-3" />
          </Link>
        </div>
      ) : null}
    </div>
  )
}

function MobileNavigation({ isAdmin, isContributor, dualRoleContributor, userId }) {
  const location = useLocation()
  const studentLinks = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Library', path: '/library', icon: BookOpen },
    { label: 'Services', path: '/assistance', icon: GraduationCap },
    { label: 'Food', path: '/food', icon: ChefHat },
    { label: 'Profile', path: '/profile', icon: UserRound },
  ]
  const adminLinks = [
    { label: 'Overview', path: '/admin/overview', icon: LayoutDashboard },
    { label: 'Library', path: '/admin/library', icon: BookOpen },
    { label: 'Services', path: '/admin/services', icon: BriefcaseBusiness },
    { label: 'Vendors', path: '/admin/overview?tab=vendors', icon: ChefHat },
    { label: 'Users', path: '/admin/users', icon: UsersRound },
  ]
  const contributorLinks = [
    { label: 'Overview', path: '/contributor/dashboard', icon: LayoutDashboard },
    { label: 'Materials', path: '/contributor/materials', icon: Upload },
    { label: 'Academics', path: '/contributor/academics', icon: School },
    { label: 'Vendors', path: '/contributor/vendors', icon: Store },
    { label: 'Profile', path: '/profile', icon: UserRound },
  ]
  const mobileLinks = isAdmin ? adminLinks : isContributor ? contributorLinks : studentLinks

  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.05)] backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {mobileLinks.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={dualRoleContributor && !isContributor ? `${path}?view=student` : path}
            end={path === '/dashboard'}
            onClick={() => {
              if (dualRoleContributor) setContributorStudentView(userId, !isContributor)
            }}
            className={({ isActive }) => {
              const tab = new URLSearchParams(location.search).get('tab')
              const isSelectedAdminTab = isAdmin && location.pathname === '/admin/overview'
                && ((path.endsWith('tab=vendors') && tab === 'vendors')
                  || (path.endsWith('tab=payments') && tab === 'payments'))
              const overviewHasTabSelected = isAdmin && path === '/admin/overview' && ['vendors', 'payments'].includes(tab)
              const active = isAdmin ? (isSelectedAdminTab || (isActive && !overviewHasTabSelected)) : isActive
              return `flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${active ? 'text-emerald' : 'text-slate-400 hover:text-slate-700'}`
            }}
          >
            <Icon aria-hidden="true" className="size-[19px]" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

export function DashboardLayout() {
  const { user, isStudent, hasRole, isFreeLaunchMode } = useAuth()
  const isAdmin = hasRole('admin') && !hasRole('student')
  const { openCheckout } = usePaymentCheckout()
  const location = useLocation()
  const isDualRoleContributor = hasRole('contributor') && isStudent && !hasRole('admin')
  const isStudentView = isDualRoleContributor && isContributorStudentView(user, location.search)
  const isContributorWorkspace = hasRole('contributor')
    && !hasRole('admin')
    && (!isStudent || !isStudentView || location.pathname.startsWith('/contributor/'))
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pageTitle = pageTitles[location.pathname]
    ?? (location.pathname.startsWith('/assistance/requests/') || location.pathname.startsWith('/studio/requests/')
      ? 'Request details'
      : location.pathname.startsWith('/workspace/') ? 'Your workspace' : 'Kampasi')
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'student'
  const isPremium = Boolean(user?.student_profile?.is_premium)

  return (
    <div className="min-h-screen bg-offwhite lg:flex">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] bg-navy lg:block">
        <SidebarContent />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-navy/50 backdrop-blur-[2px]"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-[min(290px,86vw)] bg-navy shadow-2xl">
            <SidebarContent closeMenu={() => setMobileMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 lg:ml-[264px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-7 lg:h-[76px] lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-500">
                  {isAdmin ? 'System administration' : isContributorWorkspace ? 'Contributor operations' : location.pathname === '/dashboard' ? `Karibu, ${firstName}` : 'Kampasi student space'}
                </p>
                <h1 className="truncate text-base font-bold tracking-tight text-navy sm:text-lg">{pageTitle}</h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {isStudent && !isContributorWorkspace && !isFreeLaunchMode && (
                isPremium ? (
                  <span className="hidden items-center gap-1.5 rounded-full border border-amber/30 bg-amber/10 px-3 py-1.5 text-[11px] font-bold text-amber-800 sm:inline-flex">
                    <span className="size-1.5 rounded-full bg-amber" /> Premium
                  </span>
                ) : (
                  <button type="button" onClick={() => openCheckout({ payableType: 'PremiumSubscription', payableId: null, amount: 3000, title: 'Kampasi Premium · 1 month' })} className="hidden rounded-xl bg-amber px-3 py-2 text-xs font-bold text-navy shadow-sm transition hover:bg-amber/90 md:inline-flex">
                    Upgrade to Premium
                  </button>
                )
              )}
              <NotificationMenu />
              <span className="hidden h-8 w-px bg-slate-200 sm:block" />
              <UserMenu />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 sm:px-7 sm:pt-8 lg:px-9 lg:pb-10">
          <Outlet />
        </main>
      </div>
      <MobileNavigation
        isAdmin={isAdmin}
        isContributor={isContributorWorkspace}
        dualRoleContributor={isDualRoleContributor}
        userId={user?.id}
      />
    </div>
  )
}
