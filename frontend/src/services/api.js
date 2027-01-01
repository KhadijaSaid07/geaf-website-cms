import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
const API_BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStoredTokens = () => {
  const access = localStorage.getItem('geaf_access') || sessionStorage.getItem('geaf_access');
  const refresh = localStorage.getItem('geaf_refresh') || sessionStorage.getItem('geaf_refresh');
  return { access, refresh };
};

export const setStoredTokens = ({ access, refresh, remember = false }) => {
  const target = remember ? localStorage : sessionStorage;
  const other = remember ? sessionStorage : localStorage;
  other.removeItem('geaf_access');
  other.removeItem('geaf_refresh');
  if (access) target.setItem('geaf_access', access);
  if (refresh) target.setItem('geaf_refresh', refresh);
};

export const clearStoredTokens = () => {
  localStorage.removeItem('geaf_access');
  localStorage.removeItem('geaf_refresh');
  sessionStorage.removeItem('geaf_access');
  sessionStorage.removeItem('geaf_refresh');
};

api.interceptors.request.use((config) => {
  const { access } = getStoredTokens();
  if (access && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.skipAuth &&
      !originalRequest.url?.includes('/auth/login/')
    ) {
      const { refresh } = getStoredTokens();
      if (!refresh) {
        clearStoredTokens();
        window.dispatchEvent(new Event('geaf:session-expired'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const res = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh });
        const remember = Boolean(localStorage.getItem('geaf_refresh'));
        setStoredTokens({
          access: res.data.access,
          refresh: res.data.refresh || refresh,
          remember,
        });
        processQueue(null, res.data.access);
        originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
        return api(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        clearStoredTokens();
        window.dispatchEvent(new Event('geaf:session-expired'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const extractErrorMessage = (error, fallback = 'An unexpected error occurred.') => {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    if (Array.isArray(val)) return `${firstKey}: ${val[0]}`;
    if (typeof val === 'string') return `${firstKey}: ${val}`;
  }
  return fallback;
};

export default api;
