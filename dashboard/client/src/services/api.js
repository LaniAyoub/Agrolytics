import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle 401 responses (logout user)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const dashboardAPI = {
  // Get dashboard summary
  getSummary: async () => {
    const response = await api.get('/dashboard/overview');
    return response.data;
  },

  // Get overview data
  getOverview: async () => {
    const response = await api.get('/dashboard/overview');
    return response.data;
  },

  // Get city statistics
  getCityStats: async (city = null) => {
    const params = city ? { city } : {};
    const response = await api.get('/stats/cities', { params });
    return response.data;
  },

  // Get disease analytics
  getDiseaseAnalytics: async (city = null) => {
    const params = city ? { city } : {};
    const response = await api.get('/analytics/diseases', { params });
    return response.data;
  },

  // Get active alerts
  getAlerts: async (city = null, type = null) => {
    const params = {};
    if (city) params.city = city;
    if (type) params.type = type;
    const response = await api.get('/alerts', { params });
    return response.data;
  },

  // Get advanced analytics
  getAdvancedAnalytics: async () => {
    const response = await api.get('/analytics/advanced');
    return response.data;
  },

  // Get available cities
  getCities: async () => {
    const response = await api.get('/cities');
    return response.data;
  },

  // Get statistics summary
  getStatsSummary: async (city = null) => {
    const params = city ? { city } : {};
    const response = await api.get('/stats/summary', { params });
    return response.data;
  },

  // Get summary statistics (alias for compatibility)
  getSummaryStats: async (city = null) => {
    const params = city ? { city } : {};
    const response = await api.get('/stats/summary', { params });
    return response.data;
  },

  // Get time series data
  getTimeSeries: async (city = null, days = 30) => {
    const params = { days };
    if (city) params.city = city;
    const response = await api.get('/timeseries', { params });
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // Get personalized farm data (authenticated users only)
  getMyFarm: async (days = '30') => {
    const response = await api.get(`/my-farm/overview?days=${days}`);
    return response.data;
  },
};

export default api;
