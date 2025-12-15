import axios, { AxiosHeaders } from 'axios';

// Resolve API base URL with safe defaults:
// - Prefer VITE_API_BASE_URL when provided
// - Otherwise fall back to the current origin so the frontend can be hosted
//   alongside the backend (same domain / same server)
// - For local development (where no env var nor browser origin can be detected)
//   use http://localhost:8000 so requests keep working
const runtimeBaseUrl =
  (typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_BASE_URL : undefined) ??
  (typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'http://localhost:8000');

const api = axios.create({
  baseURL: runtimeBaseUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    if (!config.headers) {
      config.headers = new AxiosHeaders();
    }

    if (!(config.headers instanceof AxiosHeaders)) {
      config.headers = new AxiosHeaders(config.headers);
    }

    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

export default api;
