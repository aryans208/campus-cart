import axios from 'axios';
import { TOKEN_KEY } from '../constants';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 20000,
});

// Attach the JWT to every request. The server verifies it on every call; the browser is never trusted.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token on a request that carried one means the session is over
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.';
  if (error.request) return 'Cannot reach the server. It may be waking up, so please retry in a few seconds.';
  return error.message || 'Something went wrong';
};

// Field-level errors from express-validator, as { fieldName: message }
export const getFieldErrors = (error) =>
  Object.fromEntries((error.response?.data?.errors || []).filter((e) => e.field).map((e) => [e.field, e.message]));

export default api;
