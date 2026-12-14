import { api } from './http.js';

export const account = {
  me: (signal) => api.get('/auth/me', { signal }).then(({ data }) => data.data),
  login: (fields) => api.post('/auth/login', fields).then(({ data }) => data.data),
  register: (fields) => api.post('/auth/register', fields).then(({ data }) => data.data),
  logout: () => api.post('/auth/logout'),
  logoutAll: () => api.post('/auth/logout-all'),
  changePassword: (fields) => api.patch('/users/me/password', fields),
  saveNotifications: (fields) => api.patch('/users/me/notifications', fields).then(({ data }) => data.data),
  remove: (fields) => api.delete('/users/me', { data: fields }),
  update: (fields) => api.patch('/users/me', fields).then(({ data }) => data.data),
};
