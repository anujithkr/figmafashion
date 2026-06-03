import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to automatically inject Authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('boutique_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle expired sessions or global auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized, clear token (except on login requests)
    if (error.response && error.response.status === 401) {
      if (!error.config.url.includes('/auth/login')) {
        localStorage.removeItem('boutique_admin_token');
        // Let application react to this if needed by reloading or redirecting
        if (window.location.pathname.startsWith('/admin')) {
          window.location.href = '/login?expired=true';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
