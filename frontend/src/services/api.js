import axios from 'axios';

// Single auth strategy for the web app: HttpOnly cookie set by the API (sent via withCredentials).
// Mobile/other clients can use "Authorization: Bearer <token>" against the same API.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 15000,
});

export const errorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (err?.message === 'Network Error') return 'Cannot reach the server. Check that the backend is running.';
  return fallback;
};

// Unwrap { success, data, meta } -> { data, meta }
export const get = async (url, params) => {
  const res = await api.get(url, { params });
  return { data: res.data.data, meta: res.data.meta };
};
export const post = async (url, body) => (await api.post(url, body)).data.data;
export const put = async (url, body) => (await api.put(url, body)).data.data;
export const patch = async (url, body) => (await api.patch(url, body)).data.data;
export const del = async (url, body) => (await api.delete(url, body ? { data: body } : undefined)).data.data;

export default api;
