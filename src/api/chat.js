import { api } from './http.js';

export const chatApi = {
  list: (signal) => api.get('/conversations', { signal }).then(({ data }) => data.data),
  start: (adId) => api.post('/conversations', { adId }).then(({ data }) => data.data),
  history: (id, { before, signal }) => api.get(`/conversations/${encodeURIComponent(id)}/messages`, {
    params: { before }, signal,
  }).then(({ data }) => data.data),
};
