import api from './api';

export const departmentService = {
  list: () => api.get('/departments').then((r) => r.data),
  getById: (id) => api.get(`/departments/${id}`).then((r) => r.data),
  create: (payload) => api.post('/departments', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/departments/${id}`, payload).then((r) => r.data),
  toggleActive: (id) => api.put(`/departments/${id}/toggle-active`).then((r) => r.data),
};

export const userService = {
  list: (params) => api.get('/users', { params }).then((r) => r.data),
  getById: (id) => api.get(`/users/${id}`).then((r) => r.data),
  toggleActive: (id) => api.put(`/users/${id}/toggle-active`).then((r) => r.data),
  reassign: (id, departmentId) => api.put(`/users/${id}/reassign`, { departmentId }).then((r) => r.data),
  remove: (id) => api.delete(`/users/${id}`).then((r) => r.data),
};

export const notificationService = {
  list: (params) => api.get('/notifications', { params }).then((r) => r.data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`).then((r) => r.data),
  markAllAsRead: () => api.put('/notifications/read-all').then((r) => r.data),
};

export const feedbackService = {
  submit: (payload) => api.post('/feedback', payload).then((r) => r.data),
  getForDepartment: (departmentId) =>
    api.get(`/feedback/department/${departmentId}`).then((r) => r.data),
};

export const analyticsService = {
  byDepartment: () => api.get('/analytics/by-department').then((r) => r.data),
  monthly: () => api.get('/analytics/monthly').then((r) => r.data),
  resolution: () => api.get('/analytics/resolution').then((r) => r.data),
  byCategory: () => api.get('/analytics/by-category').then((r) => r.data),
};

export const dashboardService = {
  getPublic: () => api.get('/dashboard/public').then((r) => r.data),
  getMapData: (params) => api.get('/dashboard/map', { params }).then((r) => r.data),
};

export const suggestionService = {
  submit: (payload) => api.post('/suggestions', payload).then((r) => r.data),
  list: (params) => api.get('/suggestions', { params }).then((r) => r.data),
  updateStatus: (id, status) => api.put(`/suggestions/${id}/status`, { status }).then((r) => r.data),
};