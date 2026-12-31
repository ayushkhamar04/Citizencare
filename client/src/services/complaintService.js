import api from './api';

export const complaintService = {
  analyze: (formData) =>
    api
      .post('/complaints/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  create: (formData) =>
    api
      .post('/complaints', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  list: (params) => api.get('/complaints', { params }).then((r) => r.data),
  getById: (id) => api.get(`/complaints/${id}`).then((r) => r.data),
  updateStatus: (id, formData) =>
    api
      .put(`/complaints/${id}/status`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  addComment: (id, text) => api.post(`/complaints/${id}/comments`, { text }).then((r) => r.data),
  assignOfficer: (id, officerId) => api.put(`/complaints/${id}/assign`, { officerId }).then((r) => r.data),
  support: (id) => api.post(`/complaints/${id}/support`).then((r) => r.data),
  verify: (id) => api.put(`/complaints/${id}/verify`).then((r) => r.data),
};