import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцепторы для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Функция проверки подключения к серверу
export const checkBackendConnection = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Не удалось подключиться к серверу');
  }
};

// API для матрасов
export const mattressAPI = {
  // Получить все матрасы
  getAll: () => api.get('/mattresses'),

  // Получить матрас по ID
  getById: (id) => api.get(`/mattresses/${id}`),

  // Создать новый матрас
  create: (data) => api.post('/mattresses', data),

  // Обновить матрас
  update: (id, data) => api.put(`/mattresses/${id}`, data),

  // Удалить матрас
  delete: (id) => api.delete(`/mattresses/${id}`),

  // Поиск матрасов
  search: (query) =>
    api.get(`/mattresses/search?q=${encodeURIComponent(query)}`),
};

// API для фирм
export const brandAPI = {
  getAll: () => api.get('/brands'),
  create: (data) => api.post('/brands', data),
  update: (id, data) => api.put(`/brands/${id}`, data),
  delete: (id) => api.delete(`/brands/${id}`),
};

// API для заказов
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
  getActive: () => api.get('/orders/active'),
  complete: (id) => api.post(`/orders/${id}/complete`),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
};

// API для продаж
export const saleAPI = {
  getAll: () => api.get('/sales'),
  create: (data) => api.post('/sales', data),
  getByDate: (date) => api.get(`/sales/date/${date}`),
  getDailySummary: (date) => api.get(`/sales/daily/${date}`),
};

// API для отчетов
export const reportAPI = {
  getZReport: (date) => api.get(`/reports/z-report/${date}`),
  getSalesReport: (startDate, endDate) =>
    api.get(`/reports/sales?start=${startDate}&end=${endDate}`),
  printReceipt: (orderId) => api.post(`/reports/print-receipt/${orderId}`),
  printZReport: (date) => api.post(`/reports/print-z-report/${date}`),
};

// API для настроек
export const settingsAPI = {
  get: () => api.get('/settings'),
  save: (settings) => api.post('/settings', { settings }),
  changePassword: (oldPassword, newPassword) =>
    api.post('/settings/change-password', { oldPassword, newPassword }),
};

// Функция для расчета цены в зависимости от размера
export const calculatePriceBySize = (basePrice, length) => {
  if (length >= 2.0 && length < 2.1) {
    return basePrice * 1.1; // +10%
  } else if (length >= 2.1 && length <= 2.2) {
    return basePrice * 1.2; // +20%
  }
  return basePrice;
};

export default api;
