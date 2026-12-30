import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import api, { TOKEN_STORAGE_KEY } from '../../services/api'
import { endpoints } from '../../services/endpoints'

function readStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

function normalizeUser(user) {
  if (!user || typeof user !== 'object') {
    throw new Error('The server did not return an authenticated user.')
  }

  const roles = Array.isArray(user.roles)
    ? user.roles.filter((role) => typeof role === 'string' || typeof role?.name === 'string')
    : []

  return { ...user, roles }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(readStoredToken)
  const [loading, setLoading] = useState(() => Boolean(readStoredToken()))
  const [isFreeLaunchMode, setIsFreeLaunchMode] = useState(true)

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
    setIsFreeLaunchMode(true)
    setLoading(false)
  }, [])

  const saveSession = useCallback((responseData) => {
    const savedToken = responseData.token
    if (!savedToken) {
      throw new Error('The server did not return an authentication token.')
    }
    const authenticatedUser = normalizeUser(responseData.user)
    window.localStorage.setItem(TOKEN_STORAGE_KEY, savedToken)
    setToken(savedToken)
    setUser(authenticatedUser)
    setLoading(true)
    return authenticatedUser
  }, [])

  const refreshUser = useCallback(async () => {
    const { data } = await api.get(endpoints.auth.me)
    const authenticatedUser = normalizeUser(data.user)
    setUser(authenticatedUser)
    setIsFreeLaunchMode(typeof data.free_launch_mode === 'boolean' ? data.free_launch_mode : true)
    return authenticatedUser
  }, [])

  const updateFreeLaunchMode = useCallback((enabled) => {
    setIsFreeLaunchMode(Boolean(enabled))
  }, [])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post(endpoints.auth.login, credentials)
    return saveSession(data)
  }, [saveSession])

  const register = useCallback(async (details) => {
    const { data } = await api.post(endpoints.auth.register, details)
    return saveSession(data)
  }, [saveSession])

  const logout = useCallback(async () => {
    try {
      if (readStoredToken()) {
        await api.post(endpoints.auth.logout)
      }
    } finally {
      clearSession()
    }
  }, [clearSession])

  useEffect(() => {
    let active = true

    const handleUnauthorized = () => {
      clearSession()
    }
    window.addEventListener('kampasi:unauthorized', handleUnauthorized)

    if (!token) {
      return () => window.removeEventListener('kampasi:unauthorized', handleUnauthorized)
    }

    api.get(endpoints.auth.me)
      .then(({ data }) => {
        if (active) {
          setUser(normalizeUser(data.user))
          setIsFreeLaunchMode(typeof data.free_launch_mode === 'boolean' ? data.free_launch_mode : true)
        }
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          clearSession()
        } else {
          console.error('Kampasi could not refresh the authenticated session.', error.message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      window.removeEventListener('kampasi:unauthorized', handleUnauthorized)
    }
  }, [clearSession, token])

  const hasRole = useCallback((roleName) => {
    const roles = user?.roles ?? []
    return roles.some((role) => (typeof role === 'string' ? role : role.name) === roleName)
  }, [user])

  const value = useMemo(() => ({
    user,
    token,
    loading,
    login,
    register,
    logout,
    refreshUser,
    isFreeLaunchMode,
    updateFreeLaunchMode,
    hasRole,
    isStudent: hasRole('student'),
    isProvider: ['contributor', 'academic_expert', 'designer', 'vendor'].some(hasRole),
  }), [user, token, loading, login, register, logout, refreshUser, isFreeLaunchMode, updateFreeLaunchMode, hasRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
