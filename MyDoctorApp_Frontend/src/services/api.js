import axios from 'axios';

const API_BASE_URL = 'http://localhost:8088/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('bmd_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — unwrap ApiResponse and handle 401
api.interceptors.response.use(
  (response) => {
    // Unwrap the backend's ApiResponse { success, message, data, timestamp }
    // So services get the actual payload directly via response.data
    const body = response.data;
    if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
      response.data = body.data;
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('bmd_token');
      localStorage.removeItem('bmd_user');
      // Only redirect if not already on login/register/auth pages
      if (!window.location.pathname.match(/\/(login|register|auth)/)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
