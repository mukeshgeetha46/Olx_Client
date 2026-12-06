import { api } from './http.js';

const payload = ({ data }) => data.data;

export const adminApi = {
  dashboard: (_key, signal) => api.get('/admin/dashboard', { signal }).then(payload),
  ads: (status, signal) => api.get('/admin/ads', { params: { status }, signal }).then(payload),
  moderateAd: (id, fields) => api.patch(`/admin/ads/${id}/moderation`, fields).then(payload),
  deleteAd: (id) => api.delete(`/admin/ads/${id}`),
  users: (q, signal) => api.get('/admin/users', { params: { q }, signal }).then(payload),
  blockUser: (id, isBlocked) => api.patch(`/admin/users/${id}/block`, { isBlocked }).then(payload),
  categories: (_key, signal) => api.get('/admin/categories', { signal }).then(payload),
  createCategory: (fields) => api.post('/admin/categories', fields).then(payload),
  updateCategory: (id, fields) => api.patch(`/admin/categories/${id}`, fields).then(payload),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  reports: (_key, signal) => api.get('/admin/reports', { signal }).then(payload),
  closeReport: (id, status) => api.patch(`/admin/reports/${id}`, { status }).then(payload),
  removeReportedAd: (id) => api.delete(`/admin/reports/${id}/ad`),
};
