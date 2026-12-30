import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChefHat,
  CircleDollarSign,
  Clock3,
  FileText,
  GraduationCap,
  LibraryBig,
  Palette,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { usePaymentCheckout } from '../../payments/usePaymentCheckout'
import api from '../../../services/api'
import { endpoints } from '../../../services/endpoints'
import { ServiceCard } from '../components/ServiceCard'

const services = [
  {
    title: 'Academic Library',
    description: 'Past papers, lecture notes & study guides.',
    path: '/library',
    icon: LibraryBig,
    tint: 'bg-sky-50 text-sky-700',
    marker: '01',
  },
  {
    title: 'Academic Assistance',
    description: 'Research proposals, SPSS & proofreading.',
    path: '/assistance',
    icon: GraduationCap,
    tint: 'bg-emerald/10 text-emerald',
    marker: '02',
  },
  {
    title: 'Creative Studio',
    description: 'Logos, posters, CVs & presentation slides.',
    path: '/studio',
    icon: Palette,
    tint: 'bg-violet-50 text-violet-700',
    marker: '03',
  },
  {
    title: 'Food Marketplace',
    description: 'Order meals from verified campus vendors.',
    path: '/food',
    icon: ChefHat,
    tint: 'bg-orange-50 text-orange-700',
    marker: '04',
  },
]

function prettyDate(date) {
  return new Intl.DateTimeFormat('en-TZ', { weekday: 'long', month: 'long', day: 'numeric' }).format(date)
}

function formatTime(dateString) {
  if (!dateString) return 'Just now'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'Just now'
  return new Intl.DateTimeFormat('en-TZ', { hour: 'numeric', minute: '2-digit' }).format(date)
}

function ActivityPanel() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get(endpoints.notifications)
      .then(({ data }) => {
        if (active) setNotifications(data.data?.data?.slice(0, 4) ?? [])
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Activity couldn’t be loaded right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">Your updates</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-navy">Recent activity</h2>
        </div>
        <span className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-600">
          <Clock3 aria-hidden="true" className="size-[18px]" />
        </span>
      </div>
      <div className="mt-5">
        {loading ? (
          <div className="space-y-4" aria-label="Loading recent activity">
            {[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-slate-100" />)}
          </div>
        ) : error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-3 text-xs text-rose-700" role="status">{error}</p>
        ) : notifications.length ? (
          <ul className="divide-y divide-slate-100">
            {notifications.map((item) => (
              <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl ${item.read_at ? 'bg-slate-100 text-slate-500' : 'bg-emerald/10 text-emerald'}`}>
                  <Sparkles aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-slate-800">{item.title}</span>
                  <span className="mt-0.5 line-clamp-1 block text-[11px] leading-5 text-slate-500">{item.body}</span>
                </span>
                <time className="shrink-0 pt-0.5 text-[10px] text-slate-400">{formatTime(item.created_at)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl bg-slate-50 px-4 py-6 text-center">
            <p className="text-sm font-semibold text-slate-700">A clear start</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">When something happens, your updates will show up here.</p>
          </div>
        )}
      </div>
      <Link to="/profile" className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald hover:text-teal-700">
        View account activity <ArrowRight aria-hidden="true" className="size-3.5" />
      </Link>
    </section>
  )
}

function WelcomePanel({ user }) {
  const { isFreeLaunchMode } = useAuth()
  const { openCheckout } = usePaymentCheckout()
  const profile = user?.student_profile
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'
  const university = profile?.university?.name || 'Your university'
  const programme = profile?.programme?.name
  const currentYear = profile?.current_year_of_study ?? profile?.year_of_study
  const isPremium = Boolean(profile?.is_premium)

  return (
    <section className="relative isolate overflow-hidden rounded-[26px] bg-gradient-to-br from-navy via-[#14233e] to-[#0d4f55] px-5 py-7 text-white shadow-xl shadow-navy/10 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      <div className="absolute -right-24 -top-32 -z-10 size-96 rounded-full border border-white/10" />
      <div className="absolute -right-6 -top-14 -z-10 size-64 rounded-full border border-white/10" />
      <div className="absolute -bottom-28 right-36 -z-10 size-52 rounded-full bg-emerald/20 blur-3xl" />

      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-semibold text-slate-200">
            <CalendarDays aria-hidden="true" className="size-3.5 text-emerald-300" />
            {prettyDate(new Date())}
          </div>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Karibu, {firstName}!</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
            Your campus essentials are right here. What would you like to get done today?
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-white">
              <GraduationCap aria-hidden="true" className="size-4 text-emerald-300" />
              {university}
            </span>
            {programme && (
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-white">
                <BookOpen aria-hidden="true" className="size-4 text-emerald-300" />
                {programme}
              </span>
            )}
            {currentYear && (
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-2 text-xs font-semibold text-white">
                <span className="grid size-4 place-items-center rounded-full bg-amber text-[9px] font-extrabold text-navy">{currentYear}</span>
                Year {currentYear}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur sm:max-w-sm lg:min-w-[220px] lg:flex-col lg:items-start">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{isFreeLaunchMode ? 'Student benefits' : 'Your membership'}</p>
            <p className="mt-1.5 text-lg font-bold text-white">{isFreeLaunchMode ? 'Free launch access' : isPremium ? 'Premium student' : 'Student account'}</p>
            <p className="mt-1 text-xs text-slate-300">
              {isFreeLaunchMode
                ? 'All premium study resources are unlocked for you.'
                : isPremium ? 'Your premium benefits are active.' : 'Make more of your campus experience.'}
            </p>
          </div>
          {isFreeLaunchMode ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald/20 px-3 py-1.5 text-[11px] font-extrabold text-emerald-100">
              <Sparkles aria-hidden="true" className="size-3.5" /> All unlocked
            </span>
          ) : isPremium ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber px-3 py-1.5 text-[11px] font-extrabold text-navy">
              <Sparkles aria-hidden="true" className="size-3.5" /> Premium
            </span>
          ) : (
            <button type="button" onClick={() => openCheckout({ payableType: 'PremiumSubscription', payableId: null, amount: 3000, title: 'Kampasi Premium · 1 month' })} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber px-3 py-2 text-xs font-bold text-navy transition hover:bg-amber/90">
              Explore Premium <ArrowRight aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <WelcomePanel user={user} />

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald">Made for your day</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-navy">Explore campus services</h2>
          </div>
          <span className="hidden text-xs font-medium text-slate-400 sm:inline">Everything you need, one tap away</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => <ServiceCard {...service} key={service.path} />)}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <ActivityPanel />
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">Start with a shortcut</p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-navy">Quick actions</h2>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-amber/10 text-amber-700">
              <ArrowDownRight aria-hidden="true" className="size-[18px]" />
            </span>
          </div>
          <div className="mt-5 space-y-2.5">
            <Link to="/library" className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-emerald/20 hover:bg-emerald/[0.03]">
              <span className="grid size-9 place-items-center rounded-xl bg-sky-50 text-sky-700"><BookOpen className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-slate-800">Find study materials</span><span className="mt-0.5 block text-[10px] text-slate-500">Browse notes and past papers</span></span>
              <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald" />
            </Link>
            <Link to="/assistance" className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-emerald/20 hover:bg-emerald/[0.03]">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald/10 text-emerald"><FileText className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-slate-800">Get academic support</span><span className="mt-0.5 block text-[10px] text-slate-500">Connect with a trusted expert</span></span>
              <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald" />
            </Link>
            <Link to="/payments" className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-emerald/20 hover:bg-emerald/[0.03]">
              <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><CircleDollarSign className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-slate-800">Check your payments</span><span className="mt-0.5 block text-[10px] text-slate-500">Review receipts and history</span></span>
              <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
