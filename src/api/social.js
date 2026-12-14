import { api } from './http.js';

const payload = ({ data }) => data.data;

export const socialApi = {
  profile: (id, signal) => api.get(`/users/${encodeURIComponent(id)}/public`, { signal }).then(payload),
  followers: (_key, signal) => api.get('/users/me/followers', { signal }).then(payload),
  following: (_key, signal) => api.get('/users/me/following', { signal }).then(payload),
  follow: (id) => api.put(`/users/${id}/follow`).then(payload),
  unfollow: (id) => api.delete(`/users/${id}/follow`).then(payload),
  notifications: (signal) => api.get('/notifications/listings', { signal }).then(payload),
  markNotificationRead: (id) => api.put(`/notifications/listings/${id}/read`),
};
