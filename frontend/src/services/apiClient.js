import axios from 'axios';
import { env } from '../config/env';

/**
 * Centralized Axios client.
 * Base URL is sourced exclusively from env.apiBaseUrl.
 */
const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isAdminEndpoint = url.startsWith('/admin') && !url.startsWith('/admin/auth/login');
    if (isAdminEndpoint) {
      const token = localStorage.getItem('as_owner_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const extractApiError = (error) => {
  if (!error.response) {
    return {
      isNetworkError: true,
      status: 0,
      errorCode: 'BACKEND_UNAVAILABLE',
      message: 'Backend server is currently unavailable. Please ensure the Spring Boot API is running.',
      fieldErrors: {},
    };
  }

  const data = error.response.data || {};
  return {
    isNetworkError: false,
    status: error.response.status,
    errorCode: data.error || 'API_ERROR',
    message: data.message || `Request failed with status ${error.response.status}.`,
    fieldErrors: data.fieldErrors || {},
  };
};

export default apiClient;
