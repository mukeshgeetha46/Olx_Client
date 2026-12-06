import axios from 'axios';

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');

export const api = axios.create({
  baseURL: apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`,
  withCredentials: true,
});

export function apiErrorMessage(error) {
  return error.response?.data?.message || 'QuickSell could not complete the request. Try again.';
}

export function mediaUrl(path) {
  return new URL(path, new URL(apiUrl, window.location.origin)).href;
}
