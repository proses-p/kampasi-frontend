import api from '../api'
import { downloadServiceFile } from './downloadServiceFile'

const unwrap = (response) => response.data

export const studioApi = {
  getServices: () => api.get('/studio/services').then(unwrap),
  submitRequest: (formData) => api.post('/studio/requests', formData).then(unwrap),
  getMyRequests: (params = {}) => api.get('/studio/my-requests', { params }).then(unwrap),
  getRequestDetails: (id) => api.get(`/studio/requests/${id}`).then(unwrap),
  respondToQuotation: (quotationId, status) => api.patch(
    `/studio/quotations/${quotationId}/respond`,
    { status },
  ).then(unwrap),
  requestRevision: (requestId, feedback) => api.post(
    `/studio/requests/${requestId}/revisions`,
    { feedback },
  ).then(unwrap),
  completeRequest: (requestId) => api.patch(`/studio/requests/${requestId}/complete`).then(unwrap),
  downloadFile: (type, fileId, fileName) => downloadServiceFile('studio', type, fileId, fileName),
  getDesignerAssignments: (params = {}) => api.get('/studio/designer/assignments', { params }).then(unwrap),
  submitQuotation: (id, data) => api.post(`/studio/designer/requests/${id}/quotations`, data).then(unwrap),
  startWork: (id) => api.patch(`/studio/designer/requests/${id}/start`).then(unwrap),
  uploadDeliverable: (id, formData) => api.post(`/studio/designer/requests/${id}/deliverables`, formData).then(unwrap),
  getAdminRequests: (params = {}) => api.get('/studio/admin/requests', { params }).then(unwrap),
  getAdminDesigners: (params = {}) => api.get('/studio/admin/designers', { params }).then(unwrap),
  registerDesigner: (data) => api.post('/studio/admin/designers', data).then(unwrap),
  assignDesigner: (requestId, designerId) => api.patch(
    `/studio/admin/requests/${requestId}/assign`,
    { designer_id: designerId },
  ).then(unwrap),
}
