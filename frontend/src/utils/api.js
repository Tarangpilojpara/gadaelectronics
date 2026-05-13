import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/users/token/refresh/`, { refresh });
          localStorage.setItem('access_token', data.access);
          err.config.headers.Authorization = `Bearer ${data.access}`;
          return api(err.config);
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// Products
export const getProducts = (params) => api.get('/products/', { params });
export const getProduct = (slug) => api.get(`/products/${slug}/`);
export const getFeaturedProducts = () => api.get('/products/featured/');
export const getCategoriesList = () => api.get('/products/categories_list/');

// Hero Slides
export const getHeroSlides = () => api.get('/offers/hero-slides/');

// Orders
export const createOrder = (data) => api.post('/orders/', data);
export const getMyOrders = () => api.get('/orders/');

// Auth
export const registerUser = (data) => api.post('/users/register/', data);
export const loginUser = (data) => api.post('/users/login/', data);
export const googleAuth = (data) => api.post('/users/google-auth/', data);
export const getProfile = () => api.get('/users/profile/');
export const updateProfile = (data) => api.put('/users/profile/', data);

export const getOffers = () => api.get('/offers/');