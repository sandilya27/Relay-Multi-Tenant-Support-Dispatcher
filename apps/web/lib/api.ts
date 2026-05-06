import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('relay_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('relay_token');
      localStorage.removeItem('relay_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
};

// Tenants
export const tenantsApi = {
  list: () => api.get('/tenants'),
  get: (id: string) => api.get(`/tenants/${id}`),
  create: (data: any) => api.post('/tenants', data),
  update: (id: string, data: any) => api.patch(`/tenants/${id}`, data),
  delete: (id: string) => api.delete(`/tenants/${id}`),
};

// Tickets
export const ticketsApi = {
  list: (params?: any) => api.get('/tickets', { params }),
  get: (id: string) => api.get(`/tickets/${id}`),
  update: (id: string, data: any) => api.patch(`/tickets/${id}`, data),
  getStatus: (slug: string, ticketId: string) =>
    api.get(`/tickets/status/${slug}/${ticketId}`),
  intake: (slug: string, data: any) => api.post(`/tickets/intake/${slug}`, data),
};

// Customers
export const customersApi = {
  list: (params?: any) => api.get('/customers', { params }),
  get: (id: string) => api.get(`/customers/${id}`),
  create: (data: any) => api.post('/customers', data),
  update: (id: string, data: any) => api.patch(`/customers/${id}`, data),
  delete: (id: string) => api.delete(`/customers/${id}`),
};

// KB
export const kbApi = {
  list: () => api.get('/kb'),
  get: (id: string) => api.get(`/kb/${id}`),
  create: (data: any) => api.post('/kb', data),
  update: (id: string, data: any) => api.patch(`/kb/${id}`, data),
  delete: (id: string) => api.delete(`/kb/${id}`),
};
