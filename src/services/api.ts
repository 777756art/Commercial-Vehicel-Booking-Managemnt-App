import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  verify: () => api.get('/auth/verify'),
};

// Booking API
export const bookingAPI = {
  create: (data: any) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/customer/my-bookings'),
  getDriverBookings: () => api.get('/bookings/driver/my-bookings'),
  getPendingBookings: () => api.get('/bookings/driver/pending'),
  getById: (id: string) => api.get(`/bookings/${id}`),
  accept: (id: string) => api.patch(`/bookings/${id}/accept`),
  decline: (id: string, reason: string) =>
    api.patch(`/bookings/${id}/decline`, { reason }),
  complete: (id: string, finalPrice?: number) =>
    api.patch(`/bookings/${id}/complete`, { finalPrice }),
  cancel: (id: string) => api.patch(`/bookings/${id}/cancel`),
  startTrip: (id: string) => api.patch(`/bookings/${id}/start`),
  verifyOtp: (id: string, otp: string) => api.patch(`/bookings/${id}/verify-otp`, { otp }),
  getAllBookings: () => api.get('/bookings'),
};

// Payment API
export const paymentAPI = {
  create: (data: any) => api.post('/payments', data),
  getMyPayments: () => api.get('/payments/user/my-payments'),
  getById: (id: string) => api.get(`/payments/${id}`),
  processRefund: (bookingId: string, amount: number, reason: string) =>
    api.post(`/payments/${bookingId}/refund`, { amount, reason }),
  getAllPayments: () => api.get('/payments'),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile/me'),
  getById: (id: string) => api.get(`/users/${id}`),
  update: (id: string, data: any) => api.patch(`/users/${id}`, data),
  getByRole: (role: string) => api.get(`/users/role/${role}`),
  getAllUsers: () => api.get('/users'),
  rate: (id: string, rating: number) => api.patch(`/users/${id}/rate`, { rating }),
  getAvailableDrivers: () => api.get('/users/search/available'),
  deactivate: (id: string) => api.patch(`/users/${id}/deactivate`),
  activate: (id: string) => api.patch(`/users/${id}/activate`),
  getDriverStats: () => api.get('/users/driver/stats'),
  getDriverEfficiency: () => api.get('/users/driver/efficiency'),
  getMaintenanceLogs: () => api.get('/users/driver/maintenance'),
  addMaintenanceLog: (data: any) => api.post('/users/driver/maintenance', data),
};

// Chat API
export const chatAPI = {
  getMessages: (bookingId: string) => api.get(`/chat/${bookingId}`),
  sendMessage: (bookingId: string, text: string) => api.post(`/chat/${bookingId}`, { text }),
};

// Live / Analytics API
export const liveAPI = {
  getStats: () => api.get('/live/stats'),
  getHealth: () => api.get('/live/health'),
  getActivities: () => api.get('/live/activity'),
  getTracking: (bookingId: string) => api.get(`/live/track/${bookingId}`),
};

// Dispute API
export const disputeAPI = {
  getAll: () => api.get('/disputes'),
  getById: (id: string) => api.get(`/disputes/${id}`),
  resolve: (id: string) => api.patch(`/disputes/${id}/resolve`),
};

// Pricing API
export const pricingAPI = {
  getEstimate: (data: any) => api.post('/pricing/estimate', data),
};

// ML API
export const mlAPI = {
  getDemand: (location: string, vehicleType: string) =>
    api.get('/ml/demand', { params: { location, vehicleType } }),
  getSurgePricing: (data: any) => api.post('/ml/surge-pricing', data),
  matchDrivers: (bookingId: string) => api.post('/ml/match-drivers', { bookingId }),
  optimizeRoute: (bookingId: string, stops?: string[]) =>
    api.post('/ml/optimize-route', { bookingId, stops }),
  getCompleteAnalysis: (data: any) => api.post('/ml/complete-analysis', data),
  getAnalytics: (days?: number) => api.get('/ml/analytics', { params: { days } }),
};

export default api;
