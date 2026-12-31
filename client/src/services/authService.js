import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (formData) =>
    api
      .put('/auth/me', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  changePassword: (payload) => api.put('/auth/change-password', payload).then((r) => r.data),
  createOfficer: (payload) => api.post('/auth/create-officer', payload).then((r) => r.data),
};
