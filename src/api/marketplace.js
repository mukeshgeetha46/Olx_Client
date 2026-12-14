import { api } from './http.js';

export const marketplace = {
  categories: (_key, signal) => api.get('/categories', { signal }).then(({ data }) => data.data),
  locations: (q, signal) => api.get('/locations', { params: { q }, signal }).then(({ data }) => data.data),
  list: (query, signal) => api.get('/ads', { params: new URLSearchParams(query), signal }).then(({ data }) => data.data),
  get: (id, signal) => api.get(`/ads/${encodeURIComponent(id)}`, { signal }).then(({ data }) => data.data),
  mapLocation: (id, signal) => api.get(`/ads/${encodeURIComponent(id)}/map-location`, { signal }).then(({ data }) => data.data),
  create: (fields) => api.post('/ads', fields).then(({ data }) => data.data),
  update: (id, fields) => api.patch(`/ads/${id}`, fields).then(({ data }) => data.data),
  mine: (_key, signal) => api.get('/ads/mine', { signal }).then(({ data }) => data.data),
  interestedBuyers: (id, signal) => api.get(`/ads/${id}/interested-buyers`, { signal }).then(({ data }) => data.data),
  markSold: (id, buyerId) => api.patch(`/ads/${id}/sold`, { buyerId }),
  purchases: (_key, signal) => api.get('/purchases', { signal }).then(({ data }) => data.data),
  delete: (id) => api.delete(`/ads/${id}`),
  favorites: (_key, signal) => api.get('/favorites', { signal }).then(({ data }) => data.data),
  favorite: (id, signal) => api.get(`/ads/${id}/favorite`, { signal }).then(({ data }) => data.data),
  addFavorite: (id) => api.put(`/ads/${id}/favorite`).then(({ data }) => data.data),
  removeFavorite: (id) => api.delete(`/ads/${id}/favorite`).then(({ data }) => data.data),
  report: (id, fields) => api.post(`/ads/${id}/reports`, fields).then(({ data }) => data.data),
};
