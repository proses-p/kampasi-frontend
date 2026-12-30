import api from '../api'

const unwrap = (response) => response.data

export const paymentsApi = {
  initiatePayment: (data) => api.post('/payments/initiate', data).then(unwrap),
  getMyPayments: (params = {}) => api.get('/payments/my-payments', { params }).then(unwrap),
  getPaymentReceipt: (id) => api.get(`/payments/${id}`).then(unwrap),
  simulateSuccess: (paymentId) => api.post(`/payments/sandbox/simulate-success/${paymentId}`).then(unwrap),
  submitReview: (data) => api.post('/reviews', data).then(unwrap),
  getAdminPayments: (params = {}) => api.get('/payments/admin/all', { params }).then(unwrap),
  getAdminCommissions: (params = {}) => api.get('/payments/admin/commissions', { params }).then(unwrap),
  confirmCashPayment: (id) => api.patch(`/payments/admin/${id}/confirm-cash`).then(unwrap),
  getAdminSummary: () => api.get('/admin/dashboard/summary').then(unwrap),
}
