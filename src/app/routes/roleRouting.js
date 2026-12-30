const CONTRIBUTOR_VIEW_KEY = 'kampasi-contributor-view'

function roleNames(user) {
  return new Set(
    (Array.isArray(user?.roles) ? user.roles : [])
      .map((role) => (typeof role === 'string' ? role : role?.name))
      .filter((name) => typeof name === 'string'),
  )
}

export function getDefaultRoute(user) {
  const roles = roleNames(user)

  if (roles.has('admin')) return '/admin/overview'
  if (roles.has('contributor')) return '/contributor/dashboard'
  if (roles.has('vendor')) return '/workspace/vendor'
  if (roles.has('academic_expert') || roles.has('designer')) return '/workspace/provider'
  if (roles.has('student')) return '/dashboard'
  return '/dashboard'
}

export function setContributorStudentView(userId, enabled) {
  if (typeof window === 'undefined' || !userId) return
  if (enabled) {
    window.sessionStorage.setItem(CONTRIBUTOR_VIEW_KEY, `${userId}:student`)
  } else {
    window.sessionStorage.removeItem(CONTRIBUTOR_VIEW_KEY)
  }
}

export function isContributorStudentView(user, search = '') {
  const roles = roleNames(user)
  if (!roles.has('contributor') || !roles.has('student')) return false
  if (new URLSearchParams(search).get('view') === 'student') return true
  if (typeof window === 'undefined' || !user.id) return false
  return window.sessionStorage.getItem(CONTRIBUTOR_VIEW_KEY) === `${user.id}:student`
}
