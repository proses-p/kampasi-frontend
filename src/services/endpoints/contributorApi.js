import api from '../api'

const unwrap = (response) => response.data

export const contributorApi = {
  getMyEntries: () => api.get('/contributor/my-entries').then(unwrap),
  getUniversities: () => api.get('/universities').then(unwrap),
  getProgrammes: (universityId) => api.get(`/universities/${universityId}/programmes`).then(unwrap),
  getCourses: (programmeId) => api.get(`/programmes/${programmeId}/courses`).then(unwrap),
  submitUniversity: (data) => api.post('/universities', data).then(unwrap),
  submitProgramme: (universityId, data) => api.post(`/universities/${universityId}/programmes`, data).then(unwrap),
  submitCourse: (programmeId, data) => api.post(`/programmes/${programmeId}/courses`, data).then(unwrap),
  submitVendor: (data) => api.post('/food/vendors/submit', data).then(unwrap),
  getPendingApprovals: () => api.get('/admin/pending-approvals').then(unwrap),
  approveAcademic: (type, id) => api.patch(`/admin/${type}/${id}/approve`).then(unwrap),
  rejectAcademic: (type, id, rejectionReason) => api.patch(
    `/admin/${type}/${id}/reject`,
    { rejection_reason: rejectionReason },
  ).then(unwrap),
}
