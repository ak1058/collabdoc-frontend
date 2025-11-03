import axios from 'axios';
import { getAuthToken, removeAuthData } from '../utils/cookies';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeAuthData();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

export const documentsAPI = {
  create: (documentData) => api.post('/documents', documentData),
  getAll: () => api.get('/documents'),
  getById: (id) => api.get(`/documents/${id}`),
  update: (id, documentData) => api.put(`/documents/${id}`, documentData),
  delete: (id) => api.delete(`/documents/${id}`),
  share: (id, shareData) => api.post(`/documents/${id}/share`, shareData),
  getSharedWithMe: () => api.get('/documents/shared-with-me'),
};

export default api;
