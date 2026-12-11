import axios from 'axios';

// Resolve API base URL: explicit VITE_API_URL override -> same-origin /api/v1 on Vercel/prod -> localhost in dev
const resolveBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) {
    if (envUrl.startsWith('/')) {
      return envUrl.replace(/\/+$/, '');
    }
    const withProtocol =
      envUrl.startsWith('http://') || envUrl.startsWith('https://')
        ? envUrl
        : `https://${envUrl}`;
    const trimmed = withProtocol.replace(/\/+$/, '');
    return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return '/api/v1';
  }
  return 'http://localhost:5000/api/v1';
};

export const API_BASE_URL = resolveBaseUrl();
export const API_ORIGIN = API_BASE_URL.startsWith('http')
  ? API_BASE_URL.replace(/\/api\/v1\/?$/, '')
  : typeof window !== 'undefined'
    ? window.location.origin
    : '';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - attach Bearer token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401 unauthorized gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect to login if the 401 happened on a protected route (not on public/optional routes)
    const isPublicUrl =
      error.config?.url?.includes('/auth/') ||
      (error.config?.url?.startsWith('/jobs') && error.config?.method === 'get');

    if (error.response?.status === 401 && !isPublicUrl) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
