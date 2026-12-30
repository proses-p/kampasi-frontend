import api from '../api'
import { downloadServiceFile } from './downloadServiceFile'

const unwrap = (response) => response.data

export const assistanceApi = {
  getServices: () => api.get('/assistance/services').then(unwrap),
  submitRequest: (formData) => api.post('/assistance/requests', formData).then(unwrap),
  getMyRequests: (params = {}) => api.get('/assistance/my-requests', { params }).then(unwrap),
  getRequestDetails: (id) => api.get(`/assistance/requests/${id}`).then(unwrap),
  respondToQuotation: (quotationId, status) => api.patch(
    `/assistance/quotations/${quotationId}/respond`,
    { status },
  ).then(unwrap),
  requestRevision: (requestId, feedback) => api.post(
    `/assistance/requests/${requestId}/revisions`,
    { feedback },
  ).then(unwrap),
  completeRequest: (requestId) => api.patch(`/assistance/requests/${requestId}/complete`).then(unwrap),
  downloadFile: (type, fileId, fileName) => downloadServiceFile('assistance', type, fileId, fileName),
  getExpertAssignments: (params = {}) => api.get('/assistance/expert/assignments', { params }).then(unwrap),
  submitQuotation: (id, data) => api.post(`/assistance/expert/requests/${id}/quotations`, data).then(unwrap),
  startWork: (id) => api.patch(`/assistance/expert/requests/${id}/start`).then(unwrap),
  uploadDeliverable: (id, formData) => api.post(`/assistance/expert/requests/${id}/deliverables`, formData).then(unwrap),
  getAdminRequests: (params = {}) => api.get('/assistance/admin/requests', { params }).then(unwrap),
  getAdminExperts: (params = {}) => api.get('/assistance/admin/experts', { params }).then(unwrap),
  registerExpert: (data) => api.post('/assistance/admin/experts', data).then(unwrap),
  assignExpert: (requestId, expertId) => api.patch(
    `/assistance/admin/requests/${requestId}/assign`,
    { expert_id: expertId },
  ).then(unwrap),
}
