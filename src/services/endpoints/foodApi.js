import api from '../api'

const unwrap = (response) => response.data

export const foodApi = {
  getCategories: () => api.get('/food/categories').then(unwrap),
  getVendors: (params = {}) => api.get('/food/vendors', { params }).then(unwrap),
  getVendorMenu: (vendorId) => api.get(`/food/vendors/${vendorId}`).then(unwrap),
  placeOrder: (data) => api.post('/food/orders', data).then(unwrap),
  getMyOrders: (params = {}) => api.get('/food/my-orders', { params }).then(unwrap),
  getOrderDetails: (id) => api.get(`/food/orders/${id}`).then(unwrap),
  cancelOrder: (id) => api.patch(`/food/orders/${id}/cancel`).then(unwrap),
  getVendorProfile: () => api.get('/food/vendor/profile').then(unwrap),
  toggleVendorOpen: () => api.patch('/food/vendor/toggle-open').then(unwrap),
  getVendorMenuItems: (params = {}) => api.get('/food/vendor/items', { params }).then(unwrap),
  createMenuItem: (formData) => api.post('/food/vendor/items', formData).then(unwrap),
  updateMenuItem: (id, data) => {
    if (data instanceof FormData) {
      data.set('_method', 'PATCH')
      return api.post(`/food/vendor/items/${id}`, data).then(unwrap)
    }

    return api.patch(`/food/vendor/items/${id}`, data).then(unwrap)
  },
  deleteMenuItem: (id) => api.delete(`/food/vendor/items/${id}`).then(unwrap),
  getVendorOrders: (params = {}) => api.get('/food/vendor/orders', { params }).then(unwrap),
  updateOrderStatus: (id, status, rejectionReason) => api.patch(
    `/food/vendor/orders/${id}/status`,
    { status, ...(rejectionReason ? { rejection_reason: rejectionReason } : {}) },
  ).then(unwrap),
  getAdminVendors: (params = {}) => api.get('/food/admin/vendors', { params }).then(unwrap),
  registerVendor: (data) => api.post('/food/admin/vendors', data).then(unwrap),
  submitContributorVendor: (data) => api.post('/food/vendors/submit', data).then(unwrap),
  verifyVendor: (id) => api.patch(`/food/admin/vendors/${id}/verify`).then(unwrap),
  rejectVendor: (id, rejectionReason) => api.patch(`/food/admin/vendors/${id}/reject`, { rejection_reason: rejectionReason }).then(unwrap),
  getAdminOrders: (params = {}) => api.get('/food/admin/orders', { params }).then(unwrap),
}
