import axios from 'axios';

// Axios instance oluştur
const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - her istekte JWT token'ı ekle
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - 401 hatalarında token'ı temizle ve login'e yönlendir
api.interceptors.response.use(
  (response) => {
    // Blob response'ları için header'ları düzgün şekilde işle
    if (response.data instanceof Blob) {
      // Header'ları response objesine ekle
      response.headers = response.headers || {};
      Object.keys(response.headers).forEach(key => {
        response.headers[key.toLowerCase()] = response.headers[key];
      });
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
