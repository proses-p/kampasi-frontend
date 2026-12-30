import {
  BookOpen,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { adminUsersApi } from '../../../services/endpoints/adminUsersApi'

const roles = ['admin', 'student', 'contributor', 'academic_expert', 'designer', 'vendor']

function collection(response) {
  const result = response?.data?.data ?? response?.data ?? response
  return Array.isArray(result) ? result : []
}

function roleNames(user) {
  return (user.roles ?? []).map((role) => (typeof role === 'string' ? role : role.name))
}

export function AdminUsersPage() {
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useState([])
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [selectedUniversity, setSelectedUniversity] = useState('')
  const [search, setSearch] = useState('')
  const [editingUser, setEditingUser] = useState(null)
  const [selectedRoles, setSelectedRoles] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [loadingUniversities, setLoadingUniversities] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userError, setUserError] = useState('')
  const [universityError, setUniversityError] = useState('')
  const [notice, setNotice] = useState('')

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true)
    setUserError('')
    try {
      setUsers(collection(await adminUsersApi.getUsers({ search: search || undefined, per_page: 50 })))
    } catch (requestError) {
      setUserError(requestError.response?.status === 404
        ? 'The current Laravel API does not expose an admin users endpoint yet. Registered users and role changes require GET /admin/users and PATCH /admin/users/{id}/roles.'
        : requestError.response?.data?.message ?? 'Registered users could not be loaded.')
    } finally {
      setLoadingUsers(false)
    }
  }, [search])

  const loadUniversities = useCallback(async () => {
    setLoadingUniversities(true)
    setUniversityError('')
    try {
      const universityList = collection(await adminUsersApi.getUniversities())
      setUniversities(universityList)
      if (universityList.length) setSelectedUniversity((current) => current || String(universityList[0].id))
    } catch (requestError) {
      setUniversityError(requestError.response?.data?.message ?? 'Universities could not be loaded.')
    } finally {
      setLoadingUniversities(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadUsers, 0)
    return () => window.clearTimeout(timer)
  }, [loadUsers])

  useEffect(() => {
    const timer = window.setTimeout(loadUniversities, 0)
    return () => window.clearTimeout(timer)
  }, [loadUniversities])

  useEffect(() => {
    if (!selectedUniversity) return undefined
    let active = true
    adminUsersApi.getProgrammes(selectedUniversity)
      .then((response) => {
        if (active) setProgrammes(collection(response))
      })
      .catch((requestError) => {
        if (active) setUniversityError(requestError.response?.data?.message ?? 'Programmes could not be loaded.')
      })
    return () => { active = false }
  }, [selectedUniversity])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return users
    return users.filter((user) => `${user.name ?? ''} ${user.email ?? ''} ${user.phone ?? ''}`.toLowerCase().includes(query))
  }, [search, users])

  function beginEdit(user) {
    setEditingUser(user)
    setSelectedRoles(roleNames(user))
    setNotice('')
  }

  async function saveRoles() {
    if (!editingUser) return
    setSaving(true)
    setUserError('')
    try {
      await adminUsersApi.updateUserRoles(editingUser.id, selectedRoles)
      setNotice(`Roles updated for ${editingUser.name}.`)
      setEditingUser(null)
      await loadUsers()
    } catch (requestError) {
      setUserError(requestError.response?.data?.message ?? 'Role assignments could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald">Administration</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy">Users &amp; Universities</h2>
        <p className="mt-1 text-sm text-slate-500">Review registered accounts, roles, campuses and academic programmes.</p>
      </header>

      <div className="flex gap-2 border-b border-slate-200">
        <button type="button" onClick={() => setTab('users')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'users' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}><UsersRound aria-hidden="true" className="mr-1.5 inline size-4" />Users &amp; Roles</button>
        <button type="button" onClick={() => setTab('universities')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'universities' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}><GraduationCap aria-hidden="true" className="mr-1.5 inline size-4" />Universities &amp; Programmes</button>
      </div>

      {notice && <p role="status" className="rounded-xl border border-emerald/20 bg-emerald/5 px-4 py-3 text-xs text-emerald">{notice}</p>}

      {tab === 'users' ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:px-5">
            <div><h3 className="text-sm font-bold text-navy">Registered accounts</h3><p className="mt-1 text-[10px] text-slate-500">Review contact details and assign platform roles.</p></div>
            <label className="relative w-full sm:max-w-xs"><span className="sr-only">Search users</span><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or phone" className="min-h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-navy" /></label>
          </div>
          {userError && <p role="alert" className="m-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 sm:m-5">{userError}</p>}
          {loadingUsers ? <div className="space-y-3 p-5">{[1, 2, 3].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}</div>
            : filteredUsers.length ? <div className="divide-y divide-slate-100">{filteredUsers.map((user) => (
              <article key={user.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-500"><UsersRound aria-hidden="true" className="size-4" /></span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="truncate text-xs font-bold text-navy">{user.name}</h4><span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${user.is_active ? 'bg-emerald/10 text-emerald' : 'bg-rose-50 text-rose-700'}`}>{user.is_active ? 'Active' : 'Inactive'}</span></div><p className="mt-1 truncate text-[10px] text-slate-500">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p><div className="mt-2 flex flex-wrap gap-1">{roleNames(user).map((role) => <span key={role} className="rounded-full bg-emerald/10 px-2 py-1 text-[9px] font-bold capitalize text-emerald">{role.replaceAll('_', ' ')}</span>)}</div></div>
                <Button type="button" variant="secondary" onClick={() => beginEdit(user)} className="min-h-9 px-3 text-[11px]"><ShieldCheck aria-hidden="true" className="size-3.5" />Manage roles</Button>
              </article>
            ))}</div>
              : !userError && <p className="p-8 text-center text-xs text-slate-500">No registered users match your search.</p>}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div><h3 className="text-sm font-bold text-navy">Academic institutions</h3><p className="mt-1 text-[10px] text-slate-500">Browse active universities and their registered programmes.</p></div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600"><span className="sr-only">Select university</span><select value={selectedUniversity} onChange={(event) => { setProgrammes([]); setUniversityError(''); setSelectedUniversity(event.target.value) }} className="min-h-10 min-w-52 rounded-xl border border-slate-200 bg-white px-3 text-xs text-navy"><option value="">Select university</option>{universities.map((university) => <option key={university.id} value={university.id}>{university.name} ({university.short_name})</option>)}</select></label>
          </div>
          {universityError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{universityError}</p>}
          {loadingUniversities ? <div className="mt-5 h-24 animate-pulse rounded-xl bg-slate-100" /> : selectedUniversity ? (
            <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              {universities.filter((university) => String(university.id) === selectedUniversity).map((university) => <article key={university.id} className="rounded-2xl bg-gradient-to-br from-navy to-[#164b51] p-5 text-white"><span className="grid size-10 place-items-center rounded-xl bg-white/10 text-amber"><MapPin aria-hidden="true" className="size-5" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-wider text-emerald-200">{university.short_name}</p><h4 className="mt-1 text-lg font-bold">{university.name}</h4><p className="mt-1 text-xs text-slate-300">{university.location ?? 'Location not specified'}</p><p className="mt-4 text-[10px] text-slate-400">{programmes.length} programme{programmes.length === 1 ? '' : 's'} available</p></article>)}
              <div className="rounded-2xl border border-slate-100 p-4"><h4 className="text-xs font-bold text-navy">Programmes</h4>{programmes.length ? <ul className="mt-3 divide-y divide-slate-100">{programmes.map((programme) => <li key={programme.id} className="flex items-center gap-3 py-3 first:pt-0"><span className="grid size-8 place-items-center rounded-lg bg-emerald/10 text-emerald"><BookOpen aria-hidden="true" className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-navy">{programme.name}</span><span className="mt-0.5 block text-[10px] text-slate-500">{programme.code} · {programme.duration_years} years</span></span></li>)}</ul> : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No programmes registered for this university.</p>}</div>
            </div>
          ) : !universityError && <p className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">Select a university to view its programmes.</p>}
        </section>
      )}

      {editingUser && <div className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setEditingUser(null) }}>
        <section role="dialog" aria-modal="true" aria-labelledby="manage-roles-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald">Account access</p><h3 id="manage-roles-title" className="mt-1 text-lg font-bold text-navy">Manage roles</h3><p className="mt-1 truncate text-xs text-slate-500">{editingUser.name} · {editingUser.email}</p>
          <fieldset className="mt-5 grid gap-2 sm:grid-cols-2"><legend className="sr-only">Assign user roles</legend>{roles.map((role) => <label key={role} className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-medium capitalize text-slate-700"><input type="checkbox" checked={selectedRoles.includes(role)} onChange={(event) => setSelectedRoles((current) => event.target.checked ? [...current, role] : current.filter((entry) => entry !== role))} className="accent-emerald" />{role.replaceAll('_', ' ')}</label>)}</fieldset>
          {userError && <p role="alert" className="mt-3 text-xs text-rose-700">{userError}</p>}
          <div className="mt-5 flex justify-end gap-2"><Button type="button" variant="secondary" disabled={saving} onClick={() => setEditingUser(null)}>Cancel</Button><Button type="button" loading={saving} onClick={saveRoles}>Save role changes</Button></div>
        </section>
      </div>}
    </div>
  )
}
