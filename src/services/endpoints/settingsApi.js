import api from '../api'

const unwrap = (response) => response.data

export const settingsApi = {
  updateProfile: (data) => api.patch('/auth/profile', data).then(unwrap),
  changePassword: (data) => api.patch('/auth/password', data).then(unwrap),
  getSessions: () => api.get('/auth/sessions').then(unwrap),
  logoutOtherSessions: () => api.post('/auth/sessions/logout-others').then(unwrap),
  getAdminSettings: () => api.get('/admin/settings').then(unwrap),
  updateAdminSettings: (data) => api.patch('/admin/settings', data).then(unwrap),
  toggleFreeLaunchMode: () => api.post('/admin/settings/toggle-free-mode').then(unwrap),
  getUniversities: () => api.get('/universities').then(unwrap),
  getProgrammes: (universityId) => api.get(`/universities/${universityId}/programmes`).then(unwrap),
}
