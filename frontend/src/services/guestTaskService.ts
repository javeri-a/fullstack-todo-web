// src/services/guestTaskService.ts
import axios from 'axios';
import { Task } from '@/types/task';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const guestTaskApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
});

// Add request interceptor to include auth token if available
guestTaskApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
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
guestTaskApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token might be expired, redirect to login
      localStorage.removeItem('access_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Guest user ID - generate once and store in localStorage
const GUEST_USER_ID_KEY = 'guest_user_id';
let _guestUserId: string | null = null;

const getGuestUserId = (): string => {
  if (_guestUserId) {
    return _guestUserId;
  }

  let guestId = localStorage.getItem(GUEST_USER_ID_KEY);
  if (!guestId) {
    guestId = `guest_${crypto.randomUUID ? crypto.randomUUID() : 'fallback-id-' + Date.now()}`;
    localStorage.setItem(GUEST_USER_ID_KEY, guestId);
    // Also store in the generic user_id key for API service compatibility
    localStorage.setItem('user_id', guestId);
  }
  _guestUserId = guestId;
  return guestId;
};

// Convert our Task type to the backend format
const taskToFrontendFormat = (task: any): Task => {
  return {
    id: task.id.toString(),
    title: task.title,
    description: task.description || '',
    status: task.status || 'pending',
    priority: task.priority || 'medium',
    category: task.category || 'General',
    created_at: task.created_at || new Date().toISOString(),
    updated_at: task.updated_at || new Date().toISOString(),
    position: task.position || 0,
    ...(task.due_date && { due_date: task.due_date })
  };
};

// Convert frontend Task to backend format
const taskToBackendFormat = (taskData: Partial<Task>) => {
  return {
    title: taskData.title || '',
    description: taskData.description || '',
    status: taskData.status || 'pending',
    priority: taskData.priority || 'medium',
    category: taskData.category || 'General',
    due_date: taskData.due_date || null
  };
};

export const guestTaskService = {
  // Get all tasks for the guest user
  async getTasks(): Promise<Task[]> {
    try {
      const guestId = getGuestUserId();
      const response = await guestTaskApi.get(`/api/${guestId}/tasks`);
      
      // If the backend doesn't have a tasks endpoint for guest users yet, 
      // we'll need to implement it. For now, we'll return an empty array
      // and eventually implement the proper endpoint
      return Array.isArray(response.data) 
        ? response.data.map(taskToFrontendFormat)
        : [];
    } catch (error) {
      console.error('Error getting guest tasks:', error);
      // Fallback to empty array
      return [];
    }
  },

  // Create a new task for the guest user
  async createTask(taskData: { title: string; description?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }): Promise<Task> {
    try {
      const guestId = getGuestUserId();
      const response = await guestTaskApi.post(`/api/${guestId}/tasks`, taskToBackendFormat(taskData));
      
      return taskToFrontendFormat(response.data);
    } catch (error) {
      console.error('Error creating guest task:', error);
      // Fallback: create a local task with a temporary ID
      return {
        id: `temp-${Date.now()}`,
        title: taskData.title,
        description: taskData.description || '',
        status: 'pending',
        priority: taskData.priority || 'medium',
        category: taskData.category || 'General',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        position: 0
      };
    }
  },

  // Get a specific task
  async getTask(taskId: string): Promise<Task> {
    try {
      const guestId = getGuestUserId();
      const response = await guestTaskApi.get(`/api/${guestId}/tasks/${taskId}`);
      
      return taskToFrontendFormat(response.data);
    } catch (error) {
      console.error('Error getting guest task:', error);
      throw new Error(`Task with id ${taskId} not found`);
    }
  },

  // Update a task
  async updateTask(taskId: string, taskData: Partial<Task>): Promise<Task> {
    try {
      const guestId = getGuestUserId();
      const response = await guestTaskApi.put(`/api/${guestId}/tasks/${taskId}`, taskToBackendFormat(taskData));
      
      return taskToFrontendFormat(response.data);
    } catch (error) {
      console.error('Error updating guest task:', error);
      // Fallback: return the task data as if it was updated
      return {
        id: taskId,
        title: taskData.title || '',
        description: taskData.description || '',
        status: taskData.status || 'pending',
        priority: taskData.priority || 'medium',
        category: taskData.category || 'General',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        position: 0
      };
    }
  },

  // Delete a task
  async deleteTask(taskId: string): Promise<void> {
    try {
      const guestId = getGuestUserId();
      await guestTaskApi.delete(`/api/${guestId}/tasks/${taskId}`);
    } catch (error) {
      console.error('Error deleting guest task:', error);
      // Continue even if the API call fails
    }
  },

  // Reorder tasks
  async reorderTasks(taskIds: string[]): Promise<void> {
    try {
      const guestId = getGuestUserId();
      await guestTaskApi.post(`/api/${guestId}/tasks/reorder`, { task_ids: taskIds });
    } catch (error) {
      console.error('Error reordering guest tasks:', error);
      // Continue even if the API call fails
    }
  },
};