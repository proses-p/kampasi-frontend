import api from '../api'

const unwrap = (response) => response.data

export const adminUsersApi = {
  getUsers: (params = {}) => api.get('/admin/users', { params }).then(unwrap),
  updateUserRoles: (userId, roles) => api.patch(`/admin/users/${userId}/roles`, { roles }).then(unwrap),
  getUniversities: () => api.get('/universities').then(unwrap),
  getProgrammes: (universityId) => api.get(`/universities/${universityId}/programmes`).then(unwrap),
}
