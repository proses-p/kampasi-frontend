import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'kampasi_token'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://kampasi.taarifa.wadudu.co.tz/api/v1',
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers['X-Kampasi-Token'] = token
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = (error.config?.url ?? '').split('?')[0].replace(/\/+$/, '')
    const isAuthenticationRequest = requestUrl.endsWith('/auth/login')
      || requestUrl.endsWith('/auth/register')

    if (error.response?.status === 401 && !isAuthenticationRequest) {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
      window.dispatchEvent(new CustomEvent('kampasi:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
