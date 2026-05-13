import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ─────────────────────────────────────────
export const adminLogin = (data) => api.post('/users/login/', data);

// ── Dashboard ────────────────────────────────────
export const getStats = () => api.get('/users/admin/stats/');

// ── Products ─────────────────────────────────────
export const adminGetProducts = () => api.get('/products/admin_all/');
export const createProduct = (data) => api.post('/products/', data);
// update by slug
export const updateProduct = (slug, data) => api.patch(`/products/${slug}/`, data);
// delete by slug
export const deleteProduct = (slug) => api.delete(`/products/${slug}/`);
// upload image — uses slug
export const uploadProductImage = (slug, formData) =>
  api.post(`/products/${slug}/upload_image/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
// delete image by image id
export const deleteProductImage = (imageId) =>
  api.delete(`/products/images/${imageId}/`);

// ── Orders ───────────────────────────────────────
export const getOrders = (params) => api.get('/orders/', { params });
export const updateOrderStatus = (id, data) =>
  api.patch(`/orders/${id}/update_status/`, data);

// ── Users ────────────────────────────────────────
// Fixed URL to match new backend: /users/admin/list/
export const getUsers = () => api.get('/users/admin/list/');
export const deleteUser = (id) => api.delete(`/users/admin/list/${id}/`);
export const updateUser = (id, data) => api.patch(`/users/admin/list/${id}/`, data);

// ── Hero Slides ──────────────────────────────────
export const getHeroSlides = () => api.get('/offers/hero-slides/');
export const createHeroSlide = (data) => {
  const isFormData = data instanceof FormData;
  return api.post('/offers/hero-slides/', data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },
  });
};
export const updateHeroSlide = (id, data) => {
  const isFormData = data instanceof FormData;
  return api.patch(`/offers/hero-slides/${id}/`, data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },
  });
};
export const deleteHeroSlide = (id) => api.delete(`/offers/hero-slides/${id}/`);

// ── Offers ───────────────────────────────────────
export const getOffers = () => api.get('/offers/');
export const createOffer = (data) => {
  const isFormData = data instanceof FormData;
  return api.post('/offers/', data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },
  });
};
export const updateOffer = (id, data) => {
  const isFormData = data instanceof FormData;
  return api.patch(`/offers/${id}/`, data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : { 'Content-Type': 'application/json' },
  });
};
export const deleteOffer = (id) => api.delete(`/offers/${id}/`);