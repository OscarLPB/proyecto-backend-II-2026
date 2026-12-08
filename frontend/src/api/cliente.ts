import axios, { AxiosError } from 'axios';
import { borrarToken, obtenerToken } from './token';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
export const USE_API = import.meta.env.VITE_USE_API === 'true';

export function resolveImagenUrl(path?: string): string {
  if (!path) return '/assets/chompas/01_chompa_trenzas_guindo.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  if (path.startsWith('/uploads/')) {
    return `${API_URL}${path}`;
  }
  return path;
}

export const api = axios.create({
  baseURL: `${API_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: AxiosError<{ message?: string | string[] }>) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      borrarToken();
    }
    const mensaje = error.response?.data?.message ?? error.message ?? 'Error al conectar con el servidor';
    return Promise.reject(new Error(Array.isArray(mensaje) ? mensaje.join(', ') : mensaje));
  },
);
