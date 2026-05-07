import axios from 'axios';
import type { Field, Booking, AuthResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:5000/api`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Service (Gọi Database thực tế)
export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data.data;
  },
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', { name, email, password });
    return response.data.data;
  }
};

export const fieldService = {
  getAll: async (): Promise<Field[]> => {
    const response = await apiClient.get('/fields');
    return response.data.data;
  },
  getById: async (id: string): Promise<Field> => {
    const response = await apiClient.get(`/fields/${id}`);
    return response.data.data;
  },
  getAvailableSlots: async (date: string) => {
    const response = await apiClient.get(`/fields/available-slots?date=${date}`);
    return response.data.data;
  },
  getTimeSlots: async () => {
    const response = await apiClient.get('/fields/time-slots');
    return response.data.data;
  },
  create: async (data: Partial<Field>): Promise<Field> => {
    const response = await apiClient.post('/fields', data);
    return response.data.data;
  },
  update: async (id: string, data: Partial<Field>): Promise<Field> => {
    const response = await apiClient.put(`/fields/${id}`, data);
    return response.data.data;
  },
  delete: async (id: string): Promise<void> => {
    const response = await apiClient.delete(`/fields/${id}`);
    return response.data;
  }
};

export const bookingService = {
  create: async (data: Record<string, unknown>) => {
    const response = await apiClient.post('/bookings', data);
    return response.data.data;
  },
  getAll: async (): Promise<Booking[]> => {
    const response = await apiClient.get('/bookings');
    return response.data.data;
  },
  getUserBookings: async (userId: string): Promise<Booking[]> => {
    const response = await apiClient.get(`/bookings/user/${userId}`);
    return response.data.data;
  },
  delete: async (bookingId: string) => {
    const response = await apiClient.delete(`/bookings/${bookingId}`);
    return response.data;
  },
  updateStatus: async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    const response = await apiClient.patch(`/bookings/${bookingId}/status`, { status });
    return response.data.data;
  },
  simulatePayment: async (bookingId: string) => {
    const response = await apiClient.post(`/bookings/${bookingId}/pay`);
    return response.data.data;
  }
};

export default apiClient;
