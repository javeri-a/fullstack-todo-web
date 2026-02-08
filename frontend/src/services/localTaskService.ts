// src/services/localTaskService.ts
import { Task } from '@/types/task';
import { v4 as uuidv4 } from 'uuid';

// Guest user ID - generate once and store in localStorage
const GUEST_USER_ID_KEY = 'guest_user_id';
let _guestUserId: string | null = null;

const getGuestUserId = (): string => {
  if (_guestUserId) {
    return _guestUserId;
  }

  let guestId = localStorage.getItem(GUEST_USER_ID_KEY);
  if (!guestId) {
    guestId = `guest_${uuidv4()}`;
    localStorage.setItem(GUEST_USER_ID_KEY, guestId);
  }
  _guestUserId = guestId;
  return guestId;
};

// Local storage key for tasks
const TASKS_STORAGE_KEY = 'guest_tasks';

// Initialize with sample tasks if none exist
const initializeSampleTasks = (): Task[] => {
  const sampleTasks: Task[] = [
    {
      id: uuidv4(),
      title: 'Welcome to the Todo App!',
      description: 'This is a sample task. Feel free to edit or delete it.',
      status: 'pending',
      priority: 'medium',
      position: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      title: 'Try adding your own task',
      description: 'Click the "Add Task" button to create a new task.',
      status: 'pending',
      priority: 'high',
      position: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      title: 'Mark tasks as completed',
      description: 'Click the circle icon next to a task to mark it as completed.',
      status: 'completed',
      priority: 'low',
      position: 2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  ];

  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(sampleTasks));
  return sampleTasks;
};

// Get tasks from local storage
export const getLocalTasks = (): Task[] => {
  try {
    const tasksJson = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!tasksJson) {
      return initializeSampleTasks();
    }

    let tasks = JSON.parse(tasksJson);

    // If no tasks exist, initialize with sample tasks
    if (!tasks || tasks.length === 0) {
      return initializeSampleTasks();
    }

    // Sort tasks by position if available
    return tasks.sort((a: Task, b: Task) => (a.position || 0) - (b.position || 0));
  } catch (error) {
    console.error('Error parsing tasks from localStorage:', error);
    return initializeSampleTasks();
  }
};

// Save tasks to local storage
export const saveLocalTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Error saving tasks to localStorage:', error);
  }
};

// Add a new task
export const addLocalTask = (taskData: { title: string; description?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }): Task => {
  const tasks = getLocalTasks();
  const newPosition = tasks.length > 0 ? Math.max(...tasks.map(t => t.position || 0)) + 1 : 0;

  const newTask: Task = {
    id: uuidv4(),
    title: taskData.title,
    description: taskData.description || '',
    status: 'pending',
    priority: taskData.priority || 'medium', // default priority
    category: taskData.category,
    position: newPosition,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...(taskData.due_date && { due_date: taskData.due_date })
  };

  tasks.unshift(newTask); // Add to the beginning of the list
  saveLocalTasks(tasks);

  return newTask;
};

// Update a task
export const updateLocalTask = (taskId: string, taskData: Partial<Task>): Task => {
  const tasks = getLocalTasks();
  const taskIndex = tasks.findIndex(task => task.id === taskId);

  if (taskIndex === -1) {
    throw new Error(`Task with id ${taskId} not found`);
  }

  const updatedTask = {
    ...tasks[taskIndex],
    ...taskData,
    updated_at: new Date().toISOString()
  };

  tasks[taskIndex] = updatedTask;
  saveLocalTasks(tasks);

  return updatedTask;
};

// Reorder tasks
export const reorderLocalTasks = (taskIds: string[]): void => {
  const tasks = getLocalTasks();

  // Create a mapping of task ID to its new position
  const taskPositionMap = new Map();
  taskIds.forEach((id, index) => {
    taskPositionMap.set(id, index);
  });

  // Update positions based on the new order
  const reorderedTasks = tasks.map(task => ({
    ...task,
    position: taskPositionMap.get(task.id) ?? task.position
  }));

  // Sort by position to ensure consistent ordering
  reorderedTasks.sort((a, b) => (a.position || 0) - (b.position || 0));

  saveLocalTasks(reorderedTasks);
};

// Delete a task
export const deleteLocalTask = (taskId: string): void => {
  const tasks = getLocalTasks();
  const filteredTasks = tasks.filter(task => task.id !== taskId);
  saveLocalTasks(filteredTasks);
};

// Get a specific task
export const getLocalTask = (taskId: string): Task | undefined => {
  const tasks = getLocalTasks();
  return tasks.find(task => task.id === taskId);
};

// Local task service object similar to the API service
export const localTaskService = {
  // Get all tasks
  async getTasks() {
    // For guest users, we'll make an API call to get tasks associated with their guest ID
    try {
      // In a real implementation, we would call the backend API
      // For now, we'll return local tasks but in a real app,
      // we would have a backend endpoint that uses the guest user ID
      return getLocalTasks();
    } catch (error) {
      console.error('Error getting tasks:', error);
      return getLocalTasks(); // fallback to local storage
    }
  },

  // Create a new task
  async createTask(taskData: { title: string; description?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    // For guest users, we'll make an API call to create tasks associated with their guest ID
    try {
      // In a real implementation, we would call the backend API
      // For now, we'll create locally but in a real app,
      // we would have a backend endpoint that uses the guest user ID
      return addLocalTask(taskData);
    } catch (error) {
      console.error('Error creating task:', error);
      return addLocalTask(taskData); // fallback to local storage
    }
  },

  // Get a specific task
  async getTask(taskId: string) {
    // In a real implementation, we would call the backend API
    // For now, we'll get from local storage
    const task = getLocalTask(taskId);
    if (!task) {
      throw new Error(`Task with id ${taskId} not found`);
    }
    return task;
  },

  // Update a task
  async updateTask(taskId: string, taskData: { title?: string; description?: string; status?: string; due_date?: string; priority?: 'low' | 'medium' | 'high'; category?: string }) {
    // In a real implementation, we would call the backend API
    // For now, we'll update in local storage
    return updateLocalTask(taskId, taskData);
  },

  // Delete a task
  async deleteTask(taskId: string) {
    // In a real implementation, we would call the backend API
    // For now, we'll delete from local storage
    deleteLocalTask(taskId);
    return { success: true };
  },

  // Reorder tasks
  async reorderTasks(taskIds: string[]) {
    // In a real implementation, we would call the backend API
    // For now, we'll reorder in local storage
    reorderLocalTasks(taskIds);
    return { success: true };
  },
};