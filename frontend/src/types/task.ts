// src/types/task.ts
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'completed';
  priority: 'low' | 'medium' | 'high';
  category?: string; // Optional category/tag
  due_date?: string;
  position?: number; // Position for ordering tasks
  user_id?: string; // Optional for guest tasks
  created_at: string;
  updated_at: string;
}