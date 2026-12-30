import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  GraduationCap,
  LaptopMinimal,
  LockKeyhole,
  LogOut,
  Save,
  Settings2,
  ShieldCheck,
  Smartphone,
  UserRound,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { settingsApi } from '../../../services/endpoints/settingsApi'
import { FreeLaunchModeCard } from '../../payments/components/FreeLaunchModeCard'
import { usePaymentCheckout } from '../../payments/usePaymentCheckout'

const inputClass = 'mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-navy outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10'
const tabDefinitions = [
  { id: 'profile', label: 'Personal & Academic', icon: UserRound },
  { id: 'security', label: 'Security & Sessions', icon: ShieldCheck },
  { id: 'membership', label: 'Membership & Billing', icon: CreditCard, role: 'student' },
  { id: 'configuration', label: 'Platform Configuration', icon: Settings2, role: 'admin' },
]

function payloadData(payload) {
  return payload?.data?.data ?? payload?.data ?? payload
}

function toList(payload) {
  const data = payloadData(payload)
  return Array.isArray(data) ? data : []
}

function firstError(errors) {
  return Object.values(errors ?? {}).flat()[0] ?? ''
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat('en-TZ', { dateStyle: 'medium' }).format(date)
}

function initials(name = '') {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'K'
}

function errorFor(errors, field) {
  return errors[field]?.[0]
}

function editablePlatformSettings(values = {}) {
  return Object.fromEntries(
    ['premium_monthly_price', 'support_phone', 'support_email']
      .filter((key) => values[key] !== undefined)
      .map((key) => [key, values[key]]),
  )
}

function Field({ label, error, children, ...props }) {
  return (
    <label className="block min-w-0 text-xs font-semibold text-slate-600" {...props}>
      {label}
      {children}
      {error && <span className="mt-1 block text-[11px] font-medium text-rose-600">{error}</span>}
    </label>
  )
}

function TextInput({ label, error, ...props }) {
  return (
    <Field label={label} error={error}>
      <input className={inputClass} {...props} />
    </Field>
  )
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null
  const isError = toast.type === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`fixed right-4 top-20 z-[80] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-xl sm:right-7 ${isError ? 'border-rose-200 text-rose-700' : 'border-emerald/20 text-slate-800'}`}
    >
      {isError
        ? <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-rose-500" />
        : <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald" />}
      <p className="max-w-sm text-sm font-medium leading-5">{toast.message}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss message" className="ml-1 rounded-lg p-1 text-slate-400 hover:bg-slate-100">
        <X aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-start gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald/10 text-emerald">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-navy">{title}</h2>
          {description && <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>}
        </div>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

function PasswordInput({ label, name, value, onChange, error }) {
  const [visible, setVisible] = useState(false)

  return (
    <Field label={label} error={error}>
      <span className="relative mt-1.5 block">
        <input
          required
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={name === 'current_password' ? 'current-password' : 'new-password'}
          value={value}
          onChange={onChange}
          className={`${inputClass} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-1 grid w-10 place-items-center rounded-lg text-slate-400 hover:text-navy"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      </span>
    </Field>
  )
}

function ProfilePanel({ user, studentProfile, isStudent, refreshUser, notify }) {
  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    university_id: studentProfile?.university_id ? String(studentProfile.university_id) : '',
    programme_id: studentProfile?.programme_id ? String(studentProfile.programme_id) : '',
    registration_number: studentProfile?.registration_number ?? '',
    year_of_study: String(studentProfile?.year_of_study ?? 1),
  })
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [loadingUniversities, setLoadingUniversities] = useState(isStudent)
  const [loadingProgrammes, setLoadingProgrammes] = useState(Boolean(studentProfile?.university_id))
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!isStudent) return undefined
    let active = true
    settingsApi.getUniversities()
      .then((response) => {
        if (active) setUniversities(toList(response))
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message ?? 'Universities could not be loaded.', 'error')
      })
      .finally(() => { if (active) setLoadingUniversities(false) })
    return () => { active = false }
  }, [isStudent, notify])

  useEffect(() => {
    if (!isStudent || !form.university_id) return undefined
    let active = true
    settingsApi.getProgrammes(form.university_id)
      .then((response) => {
        if (active) setProgrammes(toList(response))
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message ?? 'Programmes could not be loaded.', 'error')
      })
      .finally(() => { if (active) setLoadingProgrammes(false) })
    return () => { active = false }
  }, [form.university_id, isStudent, notify])

  function change(field, value) {
    if (field === 'university_id') {
      setProgrammes([])
      setLoadingProgrammes(Boolean(value))
    }
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'university_id' ? { programme_id: '' } : {}),
    }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setErrors({})
    try {
      const data = {
        name: form.name.trim(),
        phone: form.phone.trim(),
      }
      if (isStudent) {
        Object.assign(data, {
          university_id: Number(form.university_id),
          programme_id: form.programme_id ? Number(form.programme_id) : null,
          registration_number: form.registration_number.trim() || null,
          year_of_study: Number(form.year_of_study),
        })
      }
      await settingsApi.updateProfile(data)
      await refreshUser()
      notify('Your profile has been updated.')
    } catch (error) {
      const validationErrors = error.response?.data?.errors ?? {}
      setErrors(validationErrors)
      notify(firstError(validationErrors) ?? error.response?.data?.message ?? 'Profile could not be updated.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard icon={UserRound} title="Personal & Academic Profile" description="Keep your contact details and campus information up to date.">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Full Name" name="name" autoComplete="name" maxLength={255} required value={form.name} error={errorFor(errors, 'name')} onChange={(event) => change('name', event.target.value)} />
          <TextInput label="Phone Number" name="phone" type="tel" autoComplete="tel" maxLength={20} required value={form.phone} error={errorFor(errors, 'phone')} onChange={(event) => change('phone', event.target.value)} />
        </div>

        {isStudent && (
          <div className="border-t border-slate-100 pt-5">
            <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              <GraduationCap aria-hidden="true" className="size-4 text-emerald" /> Academic details
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="University" error={errorFor(errors, 'university_id')}>
                <select required disabled={loadingUniversities} value={form.university_id} onChange={(event) => change('university_id', event.target.value)} className={inputClass}>
                  <option value="">{loadingUniversities ? 'Loading universities…' : 'Select university'}</option>
                  {universities.map((university) => <option key={university.id} value={university.id}>{university.name}</option>)}
                </select>
              </Field>
              <Field label="Programme" error={errorFor(errors, 'programme_id')}>
                <select disabled={!form.university_id || loadingProgrammes} value={form.programme_id} onChange={(event) => change('programme_id', event.target.value)} className={inputClass}>
                  <option value="">{loadingProgrammes ? 'Loading programmes…' : 'Select programme (optional)'}</option>
                  {programmes.map((programme) => <option key={programme.id} value={programme.id}>{programme.name}{programme.code ? ` (${programme.code})` : ''}</option>)}
                </select>
              </Field>
              <TextInput label="Registration Number" name="registration_number" maxLength={255} value={form.registration_number} error={errorFor(errors, 'registration_number')} onChange={(event) => change('registration_number', event.target.value)} />
              <Field label="Year of Study" error={errorFor(errors, 'year_of_study')}>
                <select value={form.year_of_study} onChange={(event) => change('year_of_study', event.target.value)} className={inputClass}>
                  {[1, 2, 3, 4, 5].map((year) => <option value={year} key={year}>Year {year}</option>)}
                </select>
              </Field>
            </div>
          </div>
        )}

        {Object.keys(errors).length > 0 && !firstError(errors) && <p role="alert" className="text-xs text-rose-600">Please review the highlighted information.</p>}
        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Button type="submit" loading={busy}><Save aria-hidden="true" className="size-4" />Save Profile</Button>
        </div>
      </form>
    </SectionCard>
  )
}

function SecurityPanel({ notify }) {
  const [password, setPassword] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [sessions, setSessions] = useState([])
  const [loadingSessions, setLoadingSessions] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  const loadSessions = useCallback(async () => {
    setLoadingSessions(true)
    try {
      const response = await settingsApi.getSessions()
      setSessions(toList(response))
    } catch (error) {
      notify(error.response?.data?.message ?? 'Active sessions could not be loaded.', 'error')
    } finally {
      setLoadingSessions(false)
    }
  }, [notify])

  useEffect(() => {
    let active = true
    settingsApi.getSessions()
      .then((response) => { if (active) setSessions(toList(response)) })
      .catch((error) => {
        if (active) notify(error.response?.data?.message ?? 'Active sessions could not be loaded.', 'error')
      })
      .finally(() => { if (active) setLoadingSessions(false) })
    return () => { active = false }
  }, [notify])

  async function changePassword(event) {
    event.preventDefault()
    setBusy(true)
    setPasswordErrors({})
    try {
      await settingsApi.changePassword(password)
      setPassword({ current_password: '', password: '', password_confirmation: '' })
      notify('Your password has been changed.')
      await loadSessions()
    } catch (error) {
      const validationErrors = error.response?.data?.errors ?? {}
      setPasswordErrors(validationErrors)
      notify(firstError(validationErrors) ?? error.response?.data?.message ?? 'Password could not be changed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function logoutOthers() {
    setLoggingOut(true)
    try {
      const response = await settingsApi.logoutOtherSessions()
      await loadSessions()
      notify(response.message ?? 'Other sessions have been logged out.')
    } catch (error) {
      notify(error.response?.data?.message ?? 'Other sessions could not be logged out.', 'error')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="space-y-5">
      <SectionCard icon={LockKeyhole} title="Change Password" description="Use a strong password you don’t use on other sites.">
        <form onSubmit={changePassword} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput label="Current Password" name="current_password" value={password.current_password} error={errorFor(passwordErrors, 'current_password')} onChange={(event) => setPassword((current) => ({ ...current, current_password: event.target.value }))} />
            <span className="hidden sm:block" />
            <PasswordInput label="New Password" name="password" value={password.password} error={errorFor(passwordErrors, 'password')} onChange={(event) => setPassword((current) => ({ ...current, password: event.target.value }))} />
            <PasswordInput label="Confirm New Password" name="password_confirmation" value={password.password_confirmation} error={errorFor(passwordErrors, 'password_confirmation')} onChange={(event) => setPassword((current) => ({ ...current, password_confirmation: event.target.value }))} />
          </div>
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" loading={busy}><LockKeyhole aria-hidden="true" className="size-4" />Update Password</Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard icon={LaptopMinimal} title="Active Login Sessions" description="Review devices signed in to your account and revoke other sessions.">
        {loadingSessions ? (
          <div className="space-y-3" aria-label="Loading active sessions">
            {[1, 2].map((item) => <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />)}
          </div>
        ) : sessions.length ? (
          <ul className="divide-y divide-slate-100">
            {sessions.map((session) => (
              <li key={session.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${session.is_current ? 'bg-emerald/10 text-emerald' : 'bg-slate-100 text-slate-500'}`}>
                  {session.name?.toLowerCase().includes('mobile') ? <Smartphone aria-hidden="true" className="size-5" /> : <LaptopMinimal aria-hidden="true" className="size-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-navy">
                    {session.name || 'Signed-in device'}
                    {session.is_current && <span className="rounded-full bg-emerald/10 px-2 py-0.5 text-[9px] font-bold text-emerald">This device</span>}
                  </span>
                  <span className="mt-1 block text-[11px] text-slate-500">
                    {session.last_used_at ? `Last active ${formatDate(session.last_used_at)}` : `Signed in ${formatDate(session.created_at) || 'recently'}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">No active login sessions were found.</p>
        )}
        {sessions.filter((session) => !session.is_current).length > 0 && (
          <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
            <Button type="button" variant="secondary" loading={loggingOut} onClick={logoutOthers}>
              <LogOut aria-hidden="true" className="size-4" />Log Out All Other Devices
            </Button>
          </div>
        )}
      </SectionCard>
    </div>
  )
}

function MembershipPanel({ studentProfile, openCheckout, isFreeLaunchMode }) {
  const premium = Boolean(studentProfile?.is_premium)

  return (
    <SectionCard
      icon={CreditCard}
      title="Membership & Billing"
      description={isFreeLaunchMode ? 'Premium study resources are currently unlocked for every student.' : 'Manage your Kampasi Premium membership.'}
    >
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-navy to-[#164b51] p-5 text-white sm:p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-200">{isFreeLaunchMode ? 'Current access' : 'Current plan'}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h3 className="text-xl font-extrabold">{isFreeLaunchMode ? 'Free Launch Access' : premium ? 'Kampasi Premium' : 'Free Tier'}</h3>
          {isFreeLaunchMode
            ? <span className="rounded-full bg-emerald/20 px-2.5 py-1 text-[10px] font-extrabold text-emerald-100">ALL FEATURES UNLOCKED</span>
            : premium && <span className="rounded-full bg-amber px-2.5 py-1 text-[10px] font-extrabold text-navy">ACTIVE</span>}
        </div>
        <p className="mt-2 max-w-xl text-xs leading-5 text-slate-300">
          {isFreeLaunchMode
            ? 'All premium materials and study features are available to you at no charge during Free Launch Mode.'
            : premium
            ? 'Your premium membership is active. Continue enjoying your student benefits.'
            : 'Upgrade to unlock premium access and more of your campus experience.'}
        </p>
        {!isFreeLaunchMode && premium && studentProfile?.premium_expires_at && (
          <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white">
            <CalendarDays aria-hidden="true" className="size-4 text-emerald-200" />
            Expires {formatDate(studentProfile.premium_expires_at)}
          </p>
        )}
        {!isFreeLaunchMode && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              className="bg-amber text-navy hover:bg-amber/90 focus-visible:ring-amber"
              onClick={() => openCheckout({
                payableType: 'PremiumSubscription',
                payableId: null,
                amount: 3000,
                title: 'Kampasi Premium · 1 month',
              })}
            >
              <CreditCard aria-hidden="true" className="size-4" />
              {premium ? 'Renew Premium' : 'Upgrade to Premium'} · TSh 3,000/mo
            </Button>
          </div>
        )}
      </div>
    </SectionCard>
  )
}

function ConfigurationPanel({ notify }) {
  const [settings, setSettings] = useState({
    premium_monthly_price: '3000',
    support_phone: '+255700000000',
    support_email: 'support@kampasi.co.tz',
  })
  const [rates, setRates] = useState({
    academic_assistance: '',
    creative_studio: '',
    food_marketplace: '',
  })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let active = true
    settingsApi.getAdminSettings()
      .then((response) => {
        if (!active) return
        const data = payloadData(response)
        setSettings((current) => ({ ...current, ...editablePlatformSettings(data?.settings) }))
        setRates((current) => ({ ...current, ...data?.commission_rates }))
      })
      .catch((error) => {
        if (active) notify(error.response?.data?.message ?? 'Platform settings could not be loaded.', 'error')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [notify])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setErrors({})
    try {
      const response = await settingsApi.updateAdminSettings({
        settings: editablePlatformSettings(settings),
        commission_rates: rates,
      })
      const data = payloadData(response)
      setSettings((current) => ({ ...current, ...editablePlatformSettings(data?.settings) }))
      setRates((current) => ({ ...current, ...data?.commission_rates }))
      notify(response.message ?? 'Platform configuration saved.')
    } catch (error) {
      const validationErrors = error.response?.data?.errors ?? {}
      setErrors(validationErrors)
      notify(firstError(validationErrors) ?? error.response?.data?.message ?? 'Platform configuration could not be saved.', 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading platform settings">
        {[1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white" />)}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <FreeLaunchModeCard onNotify={notify} />
      <SectionCard icon={Settings2} title="Platform Configuration" description="Changes here affect platform settings and future payment calculations.">
        <form onSubmit={submit} className="space-y-6">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Commission Rates (%)</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <TextInput label="Academic Assistance" type="number" min="0" max="100" step="0.01" required value={rates.academic_assistance} error={errorFor(errors, 'commission_rates.academic_assistance')} onChange={(event) => setRates((current) => ({ ...current, academic_assistance: event.target.value }))} />
              <TextInput label="Creative Studio" type="number" min="0" max="100" step="0.01" required value={rates.creative_studio} error={errorFor(errors, 'commission_rates.creative_studio')} onChange={(event) => setRates((current) => ({ ...current, creative_studio: event.target.value }))} />
              <TextInput label="Food Marketplace" type="number" min="0" max="100" step="0.01" required value={rates.food_marketplace} error={errorFor(errors, 'commission_rates.food_marketplace')} onChange={(event) => setRates((current) => ({ ...current, food_marketplace: event.target.value }))} />
            </div>
          </div>
          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Subscription & Support</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextInput label="Premium Monthly Price (TZS)" type="number" min="0" step="1" required value={settings.premium_monthly_price} error={errorFor(errors, 'settings.premium_monthly_price')} onChange={(event) => setSettings((current) => ({ ...current, premium_monthly_price: event.target.value }))} />
              <TextInput label="Support Phone" type="tel" maxLength={30} required value={settings.support_phone} error={errorFor(errors, 'settings.support_phone')} onChange={(event) => setSettings((current) => ({ ...current, support_phone: event.target.value }))} />
              <TextInput label="Support Email" type="email" maxLength={255} required value={settings.support_email} error={errorFor(errors, 'settings.support_email')} onChange={(event) => setSettings((current) => ({ ...current, support_email: event.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" loading={busy}><Save aria-hidden="true" className="size-4" />Save Configuration</Button>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}

export function ProfilePage() {
  const { user, hasRole, refreshUser, isFreeLaunchMode } = useAuth()
  const { openCheckout } = usePaymentCheckout()
  const [activeTab, setActiveTab] = useState('profile')
  const [toast, setToast] = useState(null)

  const isAdmin = hasRole('admin')
  const isStudent = hasRole('student') && Boolean(user?.student_profile)
  const tabs = useMemo(
    () => tabDefinitions.filter((tab) => !tab.role || (tab.role === 'student' ? isStudent : isAdmin)),
    [isAdmin, isStudent],
  )
  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  const visibleTab = tabs.some((tab) => tab.id === activeTab) ? activeTab : 'profile'

  const roles = (user?.roles ?? []).map((role) => (
    typeof role === 'string' ? { name: role, label: role.replaceAll('_', ' ') } : role
  ))
  const studentProfile = user?.student_profile
  const campus = studentProfile?.university?.short_name || studentProfile?.university?.name
  const premium = Boolean(studentProfile?.is_premium)
  const currentYear = studentProfile?.current_year_of_study ?? studentProfile?.year_of_study

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <Toast key={toast?.id} toast={toast} onDismiss={() => setToast(null)} />

      <header className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-navy via-[#172b47] to-[#0d5556] p-5 text-white shadow-xl shadow-navy/10 sm:p-7">
        <div className="absolute -right-20 -top-24 size-64 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid size-16 shrink-0 place-items-center rounded-[20px] border border-white/20 bg-white/10 text-xl font-extrabold shadow-inner">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-200">Account settings</p>
            <h1 className="mt-1 truncate text-2xl font-extrabold tracking-tight sm:text-3xl">{user?.name || 'Your Profile'}</h1>
            <p className="mt-1 truncate text-sm text-slate-300">{user?.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((role) => (
                <span key={role.name} className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-bold capitalize text-slate-100">
                  {role.label || role.name?.replaceAll('_', ' ')}
                </span>
              ))}
              {campus && <span className="rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-slate-200">{campus}</span>}
              {isStudent && currentYear && (
                <span className="rounded-full bg-amber px-2.5 py-1 text-[10px] font-extrabold text-navy">Year {currentYear}</span>
              )}
              {isStudent && (
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${isFreeLaunchMode ? 'bg-emerald/20 text-emerald-100' : premium ? 'bg-amber text-navy' : 'bg-white/10 text-slate-200'}`}>
                  {isFreeLaunchMode ? 'Free Launch Access' : premium ? 'Kampasi Premium' : 'Free Tier'}
                </span>
              )}
            </div>
          </div>
          {user?.is_active !== false && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald/15 px-3 py-1.5 text-[10px] font-bold text-emerald-100">
              <span className="size-1.5 rounded-full bg-emerald-300" /> Active account
            </span>
          )}
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:flex-col lg:overflow-visible lg:self-start">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              onClick={() => setActiveTab(id)}
              aria-current={visibleTab === id ? 'page' : undefined}
              className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-left text-xs font-bold transition lg:w-full ${visibleTab === id ? 'bg-emerald/10 text-emerald' : 'text-slate-600 hover:bg-slate-50 hover:text-navy'}`}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {visibleTab === 'profile' && (
            <ProfilePanel key={`${user?.id}-${user?.updated_at}`} user={user} studentProfile={studentProfile} isStudent={isStudent} refreshUser={refreshUser} notify={notify} />
          )}
          {visibleTab === 'security' && <SecurityPanel notify={notify} />}
          {visibleTab === 'membership' && isStudent && <MembershipPanel studentProfile={studentProfile} openCheckout={openCheckout} isFreeLaunchMode={isFreeLaunchMode} />}
          {visibleTab === 'configuration' && isAdmin && <ConfigurationPanel notify={notify} />}
        </div>
      </div>
    </div>
  )
}
