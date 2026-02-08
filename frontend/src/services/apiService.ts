// src/services/apiService.ts
import axios from 'axios';
import { authClient } from '@/lib/better-auth-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
});

// Add request interceptor to include auth token if available
api.interceptors.request.use(
  async (config) => {
    const session = await authClient.getSession();
    if (session?.session) {
      config.headers.Authorization = `Bearer ${session.session.token}`;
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

    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.get(`/api/${userId}/tasks`, { params });
    return response.data;
  },

  // Create a new task
  async createTask(taskData: { title: string; description?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.post(`/api/${userId}/tasks`, taskData);
    return response.data;
  },

  // Get a specific task
  async getTask(taskId: string) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.get(`/api/${userId}/tasks/${taskId}`);
    return response.data;
  },

  // Update a task
  async updateTask(taskId: string, taskData: { title?: string; description?: string; status?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.put(`/api/${userId}/tasks/${taskId}`, taskData);
    return response.data;
  },

  // Delete a task
  async deleteTask(taskId: string) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.delete(`/api/${userId}/tasks/${taskId}`);
    return response.data;
  },

  // Toggle task completion status
  async toggleTaskCompletion(taskId: string) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.patch(`/api/${userId}/tasks/${taskId}/complete`);
    return response.data;
  },

  // Reorder tasks
  async reorderTasks(taskIds: string[]) {
    const session = await authClient.getSession();
    const userId = session?.user?.id || 'guest';

    const response = await api.post(`/api/${userId}/tasks/reorder`, { task_ids: taskIds });
    return response.data;
  },
};