import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false, // Set to false for CORS
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    
    // Handle CORS errors specifically
    if (error.code === 'ERR_NETWORK') {
      console.error('CORS or Network Error - Check backend CORS configuration')
    }
    
    return Promise.reject(error)
  }
)

export const invoiceAPI = {
  getAll: (filters = {}) => api.get('/invoices', { params: filters }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  submit: (id) => api.put(`/invoices/${id}/submit`),
  delete: (id) => api.delete(`/invoices/${id}`),
}

export const paymentAPI = {
  process: (data) => api.post('/payments/process', data),
  getAll: () => api.get('/payments'),
  getById: (id) => api.get(`/payments/${id}`),
}

export const reportAPI = {
  getSummary: () => api.get('/reports/summary'),
}

export const healthAPI = {
  check: () => api.get('/health'),
}

export default api