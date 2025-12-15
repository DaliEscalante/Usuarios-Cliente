import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor para agregar token
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Servicios de Autenticación
export const authService = {
    login: (email, password) => api.post('/usuarios/login', { email, password }),
    getProfile: () => api.get('/usuarios/perfil')
};

// Servicios de Usuarios
export const userService = {
    getAll: () => api.get('/usuarios'),
    getById: (id) => api.get(`/usuarios/${id}`),
    create: (data) => api.post('/usuarios', data),
    update: (id, data) => api.put(`/usuarios/${id}`, data),
    delete: (id) => api.delete(`/usuarios/${id}`),
    toggleStatus: (id) => api.patch(`/usuarios/${id}/toggle-status`),
    getVendedores: () => api.get('/usuarios/vendedores')
};

// Servicios de Ventas
export const saleService = {
    getAll: () => api.get('/ventas'),
    getById: (id) => api.get(`/ventas/${id}`),
    create: (data) => api.post('/ventas', data),
    update: (id, data) => api.put(`/ventas/${id}`, data),
    delete: (id) => api.delete(`/ventas/${id}`),
    getMySales: () => api.get('/ventas/mis-ventas'),
    getSummary: () => api.get('/ventas/resumen'),
    getByVendedor: (vendedorId) => api.get(`/ventas/vendedor/${vendedorId}`)
};

// Servicios de Productos
export const productService = {
    getAll: () => api.get('/productos'),
    getById: (id) => api.get(`/productos/${id}`),
    create: (data) => api.post('/productos', data),
    update: (id, data) => api.put(`/productos/${id}`, data),
    delete: (id) => api.delete(`/productos/${id}`),
    search: (term) => api.get(`/productos/search?q=${term}`),
    getByCategory: (categoria) => api.get(`/productos/categoria/${categoria}`)
};

// Servicios de Reportes
export const reportService = {
    salesPDF: () => api.get('/reportes/ventas/pdf', { responseType: 'blob' }),
    salesExcel: () => api.get('/reportes/ventas/excel', { responseType: 'blob' }),
    productsPDF: () => api.get('/reportes/productos/pdf', { responseType: 'blob' }),
    productsExcel: () => api.get('/reportes/productos/excel', { responseType: 'blob' }),
    usersPDF: () => api.get('/reportes/usuarios/pdf', { responseType: 'blob' })
};

// Helper para descargar archivos
export const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
};

export default api;
