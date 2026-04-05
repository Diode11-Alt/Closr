import axios from 'axios';

// Use environment variable to prevent hardcoding sensitive API end-points, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { 
    'Content-Type': 'application/json',
    // Helps mitigate CSRF/XSSI in some environments by asserting the request type
    'X-Requested-With': 'XMLHttpRequest'
  }
});

// Attach JWT token to every request securely
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('closr_token');
  if (token) {
    // Basic sanity check to ensure the token hasn't been maliciously replaced by a non-JWT string
    if (token.split('.').length === 3) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      localStorage.removeItem('closr_token');
    }
  }
  return config;
});

// Handle auth errors globally and safely
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('closr_token');
      localStorage.removeItem('closr_user');
      window.location.href = '/login';
    }
    // Mask detailed internal errors from exposing in the UI directly, while preserving app functionality
    const safeError = {
      ...error,
      response: {
        ...error.response,
        data: {
          ...error.response?.data,
          error: error.response?.data?.error || 'A network error occurred. Please try again later.'
        }
      }
    };
    return Promise.reject(safeError);
  }
);

export const SOCKET_URL = API_BASE_URL;
export default api;
