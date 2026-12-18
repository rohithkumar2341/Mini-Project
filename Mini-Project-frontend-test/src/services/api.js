import axios from 'axios';
import { API_BASE_URL } from '../config/apiConfig';

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kinetiq_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const status = error.response?.status;
    const method = config?.method?.toLowerCase();
    const isTransientFailure =
      !error.response || [408, 429, 500, 502, 503, 504].includes(status);

    // Retry read-only GET calls so transient cold starts or local hiccups recover automatically.
    if (config && method === 'get' && isTransientFailure && (config.__retryCount || 0) < 2) {
      config.__retryCount = (config.__retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, config.__retryCount * 800));
      return API(config);
    }

    const requestUrl = String(config?.url || '');
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('kinetiq_token');
      localStorage.removeItem('kinetiq_user');
      window.dispatchEvent(new CustomEvent('kinetiq:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export default API;
