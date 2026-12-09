import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (data) => api.patch('/auth/me', data).then((r) => r.data),
  changePassword: (data) => api.patch('/auth/me/password', data).then((r) => r.data),
};

export const productApi = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  get: (id) => api.get(`/products/${id}`).then((r) => r.data),
  related: (id) => api.get(`/products/${id}/related`).then((r) => r.data),
  recommended: () => api.get('/products/recommended').then((r) => r.data),
  suggestions: (q) => api.get('/products/suggestions', { params: { q } }).then((r) => r.data),
  byIds: (ids) => api.get('/products/by-ids', { params: { ids: ids.join(',') } }).then((r) => r.data),
  mine: (params) => api.get('/products/mine', { params }).then((r) => r.data),
  // multipart: create/update send images, so axios gets a FormData and can report upload progress
  create: (formData, onProgress) =>
    api.post('/products', formData, { onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded * 100) / e.total) : 0) }).then((r) => r.data),
  update: (id, formData, onProgress) =>
    api.patch(`/products/${id}`, formData, { onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded * 100) / e.total) : 0) }).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/products/${id}/status`, { status }).then((r) => r.data),
  contact: (id) => api.get(`/products/${id}/contact`).then((r) => r.data),
  report: (id, data) => api.post(`/products/${id}/report`, data).then((r) => r.data),
};

export const wishlistApi = {
  list: () => api.get('/wishlist').then((r) => r.data),
  ids: () => api.get('/wishlist/ids').then((r) => r.data),
  add: (id) => api.post(`/wishlist/${id}`).then((r) => r.data),
  remove: (id) => api.delete(`/wishlist/${id}`).then((r) => r.data),
};

export const userApi = {
  profile: (id) => api.get(`/users/${id}`).then((r) => r.data),
  products: (id, params) => api.get(`/users/${id}/products`, { params }).then((r) => r.data),
};
