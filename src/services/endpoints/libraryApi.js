import api from '../api'

const universityPath = '/universities'

function responseData(response) {
  return response.data
}

function compactParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
}

function getFileName(disposition, fallback) {
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) {
    try {
      return decodeURIComponent(encoded.replaceAll('"', ''))
    } catch {
      return fallback
    }
  }
  return disposition?.match(/filename="?([^";]+)"?/i)?.[1] ?? fallback
}

async function responseMessage(response) {
  if (response?.data instanceof Blob) {
    try {
      const payload = JSON.parse(await response.data.text())
      return payload.message
    } catch {
      return ''
    }
  }
  return response?.data?.message ?? ''
}

export const libraryApi = {
  getCategories: () => api.get('/library/categories').then(responseData),
  getMaterials: (params = {}, config = {}) => {
    const queryParams = compactParams(params)
    if (queryParams.is_premium === false) queryParams.is_premium = '0'
    if (typeof queryParams.auto_match === 'boolean') {
      queryParams.auto_match = queryParams.auto_match ? 1 : 0
    }

    return api.get('/library/materials', {
      params: queryParams,
      ...config,
    }).then(responseData)
  },
  getMaterial: (id) => api.get(`/library/materials/${id}`).then(responseData),
  toggleFavorite: (id) => api.post(`/library/materials/${id}/favorite`).then(responseData),
  getFavorites: (params = {}, config = {}) => api.get('/library/favorites', { params, ...config }).then(responseData),
  submitMaterial: (formData) => api.post('/library/materials', formData).then(responseData),
  getMySubmissions: (params = {}, config = {}) => api.get('/library/my-submissions', { params, ...config }).then(responseData),
  getAdminPending: (params = {}, config = {}) => api.get('/library/admin/pending', { params, ...config }).then(responseData),
  approveMaterial: (id) => api.patch(`/library/admin/materials/${id}/approve`).then(responseData),
  rejectMaterial: (id, rejectionReason) => api.patch(`/library/admin/materials/${id}/reject`, { rejection_reason: rejectionReason }).then(responseData),
  getUniversities: () => api.get(universityPath).then(responseData),
  getProgrammes: (universityId) => api.get(`${universityPath}/${universityId}/programmes`).then(responseData),
  getCourses: (programmeId) => api.get(`/programmes/${programmeId}/courses`).then(responseData),

  async downloadMaterial(id, fileName = 'academic-material') {
    try {
      const response = await api.get(`/library/materials/${id}/download`, { responseType: 'blob' })
      const suggestedName = getFileName(response.headers['content-disposition'], fileName)
      const safeName = suggestedName.split(/[\\/]/).pop() || 'academic-material'
      const objectUrl = URL.createObjectURL(response.data)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = safeName
      anchor.style.display = 'none'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500)

      return { fileName: safeName }
    } catch (error) {
      if (error.response?.status === 403) {
        const detail = await responseMessage(error.response)
        const premiumError = new Error(detail || 'Premium access is required to download this material.')
        premiumError.code = 'PREMIUM_REQUIRED'
        premiumError.status = 403
        throw premiumError
      }
      throw error
    }
  },
}
