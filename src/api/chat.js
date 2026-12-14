import { api } from './http.js';

export const chatReadEvent = 'quicksell:chat-read';

export const chatApi = {
  list: (signal) => api.get('/conversations', { signal }).then(({ data }) => data.data),
  unread: (signal) => api.get('/conversations/unread', { signal }).then(({ data }) => data.data),
  markRead: (id, messageId, signal) => api.put(`/conversations/${encodeURIComponent(id)}/read`, { messageId }, { signal }),
  start: (adId) => api.post('/conversations', { adId }).then(({ data }) => data.data),
  history: (id, { before, signal }) => api.get(`/conversations/${encodeURIComponent(id)}/messages`, {
    params: { before }, signal,
  }).then(({ data }) => data.data),
};
