// src/services/apiService.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token might be expired, redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const taskService = {
  // Get all tasks for the authenticated user
  async getTasks(limit: number = 20, offset: number = 0, status?: string, sort?: string, category?: string) {
    const params: any = { limit, offset };
    if (status) params.status = status;
    if (sort) params.sort = sort;
    if (category) params.category = category;

    const response = await api.get('/api/tasks', { params });
    return response.data;
  },

  // Create a new task
  async createTask(taskData: { title: string; description?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    const response = await api.post('/api/tasks', taskData);
    return response.data;
  },

  // Get a specific task
  async getTask(taskId: string) {
    const response = await api.get(`/api/tasks/${taskId}`);
    return response.data;
  },

  // Update a task
  async updateTask(taskId: string, taskData: { title?: string; description?: string; status?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    const response = await api.put(`/api/tasks/${taskId}`, taskData);
    return response.data;
  },

  // Delete a task
  async deleteTask(taskId: string) {
    const response = await api.delete(`/api/tasks/${taskId}`);
    return response.data;
  },

  // Reorder tasks
  async reorderTasks(taskIds: string[]) {
    // For now, just return success since backend doesn't support reordering yet
    return { success: true };
  },
};