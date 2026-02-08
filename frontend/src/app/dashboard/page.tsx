// src/app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, CheckCircle, Circle, Trash2, Edit3, Filter, Grid3X3, List, LogIn, Clock, Sparkles, RotateCcw } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { taskService } from '@/services/apiService';
import { guestTaskService } from '@/services/guestTaskService';
import { Task } from '@/types/task';
import { ThemeToggle } from '@/components/ThemeToggle';
import OnboardingModal from '@/components/OnboardingModal';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskCategory, setNewTaskCategory] = useState<string>('General');
  const [newTaskDueDate, setNewTaskDueDate] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<string[]>(['General', 'Work', 'Personal', 'Shopping']);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Determine which service to use based on authentication status
  const taskServiceToUse = user ? taskService : guestTaskService;

  // Check if user is new and should see onboarding
  useEffect(() => {
    if (user) {
      const hasSeenOnboarding = localStorage.getItem('onboardingComplete');
      if (!hasSeenOnboarding && tasks.length === 0) {
        setShowOnboarding(true);
      }
    }
  }, [tasks.length, user]);

  useEffect(() => {
    if (!authLoading) {
      fetchTasks();
    }
  }, [user, authLoading]); // Add user as dependency to refetch when auth status changes

  // Keyboard shortcut handlers
  const handleAddTaskShortcut = () => {
    setShowForm(true);
  };

  const handleToggleViewShortcut = () => {
    setViewMode(prev => prev === 'list' ? 'grid' : 'list');
  };

  const handleShowShortcuts = () => {
    alert('Keyboard Shortcuts:\nCtrl+N: Add new task\nCtrl+D: Toggle view (list/grid)\nShift+/: Show shortcuts');
  };

  const fetchTasks = async () => {
    if (authLoading) return; // Don't fetch if still checking auth status
    
    try {
      setLoading(true);
      const data = await taskServiceToUse.getTasks();
      // Sort tasks by position if available
      const sortedTasks = [...data].sort((a, b) => (a.position || 0) - (b.position || 0));
      setTasks(sortedTasks);
    } catch (err) {
      setError('Failed to load tasks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [isCreatingTask, setIsCreatingTask] = useState(false);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) return;
    
    setIsCreatingTask(true);
    setError(null);

    try {
      const newTask = await taskServiceToUse.createTask({
        title: newTaskTitle,
        description: newTaskDescription,
        priority: newTaskPriority, // Pass the selected priority
        category: newTaskCategory, // Pass the selected category
        ...(newTaskDueDate && { due_date: newTaskDueDate }), // Pass due date if provided
      });

      setTasks([newTask, ...tasks]);
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskPriority('medium'); // Reset to default
      setNewTaskCategory('General'); // Reset to default
      setNewTaskDueDate(''); // Reset due date
      setShowForm(false);
    } catch (err) {
      setError('Failed to create task. Please try again.');
      console.error(err);
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleToggleTask = async (task: Task) => {
    try {
      const updatedTask = await taskServiceToUse.updateTask(task.id, {
        status: task.status === 'completed' ? 'pending' : 'completed'
      });

      setTasks(tasks.map(t =>
        t.id === task.id ? updatedTask : t
      ));
    } catch (err) {
      setError('Failed to update task');
      console.error(err);
    }
  };

  const [deletedTask, setDeletedTask] = useState<{task: Task | null, timer: NodeJS.Timeout | null}>({task: null, timer: null});

  const handleDeleteTask = async (taskId: string) => {
    // Find the task to be deleted
    const taskToDelete = tasks.find(task => task.id === taskId);
    if (!taskToDelete) return;

    // Temporarily remove the task from the UI
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    setTasks(updatedTasks);

    // Clear any existing undo timer
    if (deletedTask.timer) {
      clearTimeout(deletedTask.timer);
    }

    // Set up a timer to permanently delete the task after 5 seconds
    const timer = setTimeout(async () => {
      try {
        await taskServiceToUse.deleteTask(taskId);
        setDeletedTask({task: null, timer: null}); // Reset state
      } catch (err) {
        setError('Failed to delete task');
        console.error(err);
        // Restore the task if deletion failed
        setTasks([...updatedTasks, taskToDelete]);
      }
    }, 5000);

    // Store the deleted task and timer for potential undo
    setDeletedTask({task: taskToDelete, timer});
  };

  const handleUndoDelete = () => {
    if (!deletedTask.task) return;

    // Clear the deletion timer
    if (deletedTask.timer) {
      clearTimeout(deletedTask.timer);
    }

    // Add the task back to the list
    setTasks([...tasks, deletedTask.task]);
    setDeletedTask({task: null, timer: null});
  };

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filter === 'all' ||
      (filter === 'pending' && task.status === 'pending') ||
      (filter === 'completed' && task.status === 'completed');

    const priorityMatch = priorityFilter === 'all' || task.priority === priorityFilter;

    return statusMatch && priorityMatch;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const addCategory = (newCategory: string) => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
    }
  };

  const onDragEnd = async (result: DropResult) => {
    if (!result.destination) return;

    if (result.source.index === result.destination.index) return;

    const items = Array.from(tasks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setTasks(items);

    // Save the new order to storage
    const taskIds = items.map(item => item.id);
    await taskServiceToUse.reorderTasks(taskIds);
  };

  // Show loading state while checking auth status
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated and not using guest mode
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-md w-full space-y-6 text-center">
          <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
            <LogIn className="h-12 w-12 text-gray-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to TaskFlow</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Please sign in to access your tasks or continue as a guest to try the demo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/login">
              <Button className="w-full sm:w-auto">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full sm:w-auto">
                Continue as Guest
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-bg">
      {/* Header with theme toggle */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 gap-4">
            <div className="flex items-center">
              <Link
                href="/"
                className="mr-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Go back to home"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
              </Link>
              <div>
                <h1 className="typography-display text-xl sm:text-2xl">Task Dashboard</h1>
                <p className="typography-caption">
                  {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} total
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-4 w-full sm:w-auto">
              {user ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300 hidden md:block">
                    Welcome, {user.firstName || user.email.split('@')[0]}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-300 md:hidden">
                    Hi, {user.firstName || user.email.split('@')[0]?.charAt(0)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-300 hidden md:block">Guest Mode</span>
                  <span className="text-sm text-gray-600 dark:text-gray-300 md:hidden">Guest</span>
                  <Link
                    href="/login"
                    className="btn-secondary flex items-center px-3 py-1.5 text-sm"
                  >
                    <LogIn className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Sign In</span>
                    <span className="sm:hidden">Login</span>
                  </Link>
                </div>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-col lg:flex-row gap-6">
          {/* Mobile layout - Collapsible sidebar */}
          <div className="md:hidden mb-6">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="w-full flex justify-between items-center p-4 bg-white dark:bg-gray-800 rounded-xl shadow text-left"
            >
              <span className="font-medium">Filters & Stats</span>
              <svg
                className={`w-5 h-5 transform transition-transform ${showFilters ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showFilters && (
              <div className="mt-2 space-y-4">
                <div className="card p-4">
                  <h2 className="typography-subheading mb-3">Quick Stats</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-primary/10 p-3 rounded-lg">
                      <p className="typography-caption text-xs">Total</p>
                      <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{tasks.length}</p>
                    </div>
                    <div className="bg-gradient-secondary/10 p-3 rounded-lg">
                      <p className="typography-caption text-xs">Pending</p>
                      <p className="text-lg font-bold text-secondary-600 dark:text-secondary-400">
                        {tasks.filter(t => t.status === 'pending').length}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="bg-gradient-accent/10 p-3 rounded-lg">
                      <p className="typography-caption text-xs">Completed</p>
                      <p className="text-base font-bold text-green-600 dark:text-green-400">
                        {tasks.filter(t => t.status === 'completed').length}
                      </p>
                    </div>
                    <div className="bg-gradient-warning/10 p-3 rounded-lg">
                      <p className="typography-caption text-xs">High Priority</p>
                      <p className="text-base font-bold text-red-600 dark:text-red-400">
                        {tasks.filter(t => t.priority === 'high').length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card p-4">
                  <h2 className="typography-subheading mb-3">Filters</h2>

                  <div className="mb-4">
                    <h3 className="typography-caption mb-2 flex items-center">
                      <Filter className="h-4 w-4 mr-2" />
                      Status
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'pending', 'completed'] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => setFilter(status)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                            filter === status
                              ? status === 'pending'
                                ? 'bg-yellow-500 text-white'
                                : status === 'completed'
                                  ? 'bg-green-500 text-white'
                                  : 'bg-primary-600 text-white'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="typography-caption mb-2">Priority</h3>
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'high', 'medium', 'low'] as const).map((priority) => (
                        <button
                          key={priority}
                          onClick={() => setPriorityFilter(priority)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                            priorityFilter === priority
                              ? priority === 'high'
                                ? 'bg-red-500 text-white'
                                : priority === 'medium'
                                  ? 'bg-yellow-500 text-white'
                                  : priority === 'low'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-primary-600 text-white'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="typography-caption mb-2">View</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg ${
                          viewMode === 'list'
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <List className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg ${
                          viewMode === 'grid'
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <Grid3X3 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Desktop layout - Sidebar */}
          <div className="hidden md:block lg:w-1/4 space-y-6">
            <div className="card p-6">
              <h2 className="typography-subheading mb-4">Quick Stats</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-primary/10 p-4 rounded-xl">
                  <p className="typography-caption">Total</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{tasks.length}</p>
                </div>
                <div className="bg-gradient-secondary/10 p-4 rounded-xl">
                  <p className="typography-caption">Pending</p>
                  <p className="text-2xl font-bold text-secondary-600 dark:text-secondary-400">
                    {tasks.filter(t => t.status === 'pending').length}
                  </p>
                </div>
              </div>

              {/* Detailed Stats */}
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-gradient-accent/10 p-4 rounded-xl">
                  <p className="typography-caption">Completed</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400">
                    {tasks.filter(t => t.status === 'completed').length}
                  </p>
                </div>
                <div className="bg-gradient-warning/10 p-4 rounded-xl">
                  <p className="typography-caption">High Priority</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400">
                    {tasks.filter(t => t.priority === 'high').length}
                  </p>
                </div>
              </div>

              {/* Category Distribution */}
              <div className="mt-4">
                <h3 className="typography-caption mb-2">By Category</h3>
                <div className="space-y-2">
                  {Array.from(new Set(tasks.map(t => t.category || 'Uncategorized'))).map(category => {
                    const count = tasks.filter(t => (t.category || 'Uncategorized') === category).length;
                    const percentage = tasks.length > 0 ? Math.round((count / tasks.length) * 100) : 0;

                    return (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm">{category}</span>
                        <div className="flex items-center">
                          <span className="text-sm mr-2">{count}</span>
                          <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="typography-subheading mb-4">Filters</h2>

              <div className="mb-6">
                <h3 className="typography-caption mb-2 flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Status
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'pending', 'completed'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setFilter(status)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                        filter === status
                          ? status === 'pending'
                            ? 'bg-yellow-500 text-white'
                            : status === 'completed'
                              ? 'bg-green-500 text-white'
                              : 'bg-primary-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="typography-caption mb-2">Priority</h3>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'high', 'medium', 'low'] as const).map((priority) => (
                    <button
                      key={priority}
                      onClick={() => setPriorityFilter(priority)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                        priorityFilter === priority
                          ? priority === 'high'
                            ? 'bg-red-500 text-white'
                            : priority === 'medium'
                              ? 'bg-yellow-500 text-white'
                              : priority === 'low'
                                ? 'bg-green-500 text-white'
                                : 'bg-primary-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="typography-caption mb-2">View</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg ${
                      viewMode === 'list'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg ${
                      viewMode === 'grid'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Applies to both mobile and desktop */}
          <div className="w-full md:w-full lg:w-3/4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h2 className="typography-heading text-xl sm:text-2xl">Your Tasks</h2>
                <p className="typography-body text-gray-600 dark:text-gray-400">
                  {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'} matching your filters
                </p>
              </div>
              <button
                onClick={() => setShowForm(!showForm)}
                className="btn-primary flex items-center px-4 py-2 w-full sm:w-auto justify-center"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Task
              </button>
            </div>

            {/* Task creation form */}
            <AnimatePresence>
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="card mb-6 p-4 sm:p-6"
                >
                  <h3 className="typography-subheading mb-4">Create New Task</h3>
                  <form onSubmit={handleCreateTask}>
                    <div className="mb-4">
                      <label htmlFor="title" className="typography-caption block mb-2">
                        Task Title
                      </label>
                      <input
                        id="title"
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="input-field w-full"
                        placeholder="What needs to be done?"
                        required
                        autoFocus
                      />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="description" className="typography-caption block mb-2">
                        Description (Optional)
                      </label>
                      <textarea
                        id="description"
                        value={newTaskDescription}
                        onChange={(e) => setNewTaskDescription(e.target.value)}
                        className="input-field w-full"
                        placeholder="Add details..."
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 mb-4">
                      <div>
                        <label className="typography-caption block mb-2">Priority</label>
                        <div className="flex flex-wrap gap-2">
                          {(['low', 'medium', 'high'] as const).map((priority) => (
                            <label key={priority} className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1.5">
                              <input
                                type="radio"
                                name="priority"
                                checked={newTaskPriority === priority}
                                onChange={() => setNewTaskPriority(priority)}
                                className="mr-2"
                              />
                              <span className={`capitalize ${
                                priority === 'high' ? 'text-red-500' :
                                priority === 'medium' ? 'text-yellow-500' :
                                'text-green-500'
                              }`}>
                                {priority}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="dueDate" className="typography-caption block mb-2">
                          Due Date (Optional)
                        </label>
                        <input
                          id="dueDate"
                          type="date"
                          value={newTaskDueDate}
                          onChange={(e) => setNewTaskDueDate(e.target.value)}
                          className="input-field w-full"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="typography-caption block mb-2">Category</label>
                      <select
                        value={newTaskCategory}
                        onChange={(e) => setNewTaskCategory(e.target.value)}
                        className="input-field w-full"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <div className="mt-2 flex flex-col gap-2">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="Add new category"
                            className="input-field flex-grow"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                addCategory((e.target as HTMLInputElement).value);
                                setNewTaskCategory((e.target as HTMLInputElement).value);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              const input = (e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement);
                              if (input && input.value) {
                                addCategory(input.value);
                                setNewTaskCategory(input.value);
                                input.value = '';
                              }
                            }}
                            className="btn-primary px-4 py-2"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="btn-secondary py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn-primary py-2"
                        disabled={isCreatingTask}
                      >
                        {isCreatingTask ? (
                          <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Creating...
                          </span>
                        ) : 'Create Task'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tasks list */}
            {error && (
              <div className="mb-4 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-xl">
                {error}
              </div>
            )}

            {deletedTask.task && (
              <div className="mb-4 p-4 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-xl flex justify-between items-center">
                <span>Task "{deletedTask.task.title}" deleted. You can undo this action.</span>
                <button
                  onClick={handleUndoDelete}
                  className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Undo
                </button>
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="skeleton h-24"
                  />
                ))}
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="card text-center py-16">
                <div className="mx-auto w-24 h-24 bg-gradient-primary/10 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle className="h-12 w-12 text-primary-500" />
                </div>
                <h3 className="typography-heading">No tasks found</h3>
                <p className="typography-body max-w-md mx-auto mt-2">
                  {filter === 'completed'
                    ? "You haven't completed any tasks yet."
                    : "Get started by creating a new task."}
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary mt-6"
                >
                  Create Your First Task
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="tasks-grid" isDropDisabled={filteredTasks.length === 0} isCombineEnabled={false} ignoreContainerClipping={false}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-6"
                    >
                      <AnimatePresence>
                        {filteredTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`task-card flex flex-col h-full ${
                                  task.status === 'completed' ? 'completed' : ''
                                } ${task.priority === 'high' ? 'priority-high' : task.priority === 'medium' ? 'priority-medium' : task.priority === 'low' ? 'priority-low' : ''}`}
                              >
                                <div className="flex justify-between items-start mb-4">
                                  <div className="flex items-center">
                                    <button
                                      onClick={() => handleToggleTask(task)}
                                      className="mr-3 flex-shrink-0"
                                      aria-label={task.status === 'completed' ? 'Mark as pending' : 'Mark as completed'}
                                    >
                                      {task.status === 'completed' ? (
                                        <CheckCircle className="h-6 w-6 text-green-500" />
                                      ) : (
                                        <Circle className="h-6 w-6 text-gray-400 hover:text-primary-500" />
                                      )}
                                    </button>
                                    <div>
                                      <h3 className={`font-medium ${
                                        task.status === 'completed'
                                          ? 'text-gray-500 dark:text-gray-400 line-through'
                                          : 'text-gray-900 dark:text-white'
                                      }`}>
                                        {task.title}
                                      </h3>
                                    </div>
                                  </div>
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleDeleteTask(task.id)}
                                      className="p-1.5 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                      aria-label="Delete task"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>

                                {task.description && (
                                  <p className="typography-body text-gray-600 dark:text-gray-400 mb-4 flex-1">
                                    {task.description}
                                  </p>
                                )}

                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-auto pt-4 border-t border-gray-200 dark:border-gray-700 gap-2">
                                  <div className="flex flex-col text-xs text-gray-500 dark:text-gray-400 min-w-0">
                                    <div className="flex items-center truncate">
                                      <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                                      <span className="truncate">{formatDate(task.created_at).date}</span>
                                    </div>
                                    <div className="flex items-center mt-1 truncate">
                                      <Clock className="h-3 w-3 mr-1 flex-shrink-0" />
                                      <span className="truncate">{formatDate(task.created_at).time}</span>
                                    </div>
                                  </div>

                                  <div className="flex flex-col items-start sm:items-end min-w-0 flex-shrink">
                                    {task.due_date && (
                                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1 truncate">
                                        <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                                        <span className="truncate">
                                          Due: {new Date(task.due_date).toLocaleDateString()}
                                        </span>
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-1">
                                      {task.category && (
                                        <span className="inline-block px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-full truncate max-w-[100px]">
                                          {task.category}
                                        </span>
                                      )}
                                      <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)} mr-1 flex-shrink-0`}></div>
                                      <span className="text-xs font-medium capitalize truncate">{task.priority}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                      </AnimatePresence>
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            ) : (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="tasks-list" isDropDisabled={filteredTasks.length === 0} isCombineEnabled={false} ignoreContainerClipping={false}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="space-y-4"
                    >
                      <AnimatePresence>
                        {filteredTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`task-card flex items-center justify-between ${
                                  task.status === 'completed' ? 'completed' : ''
                                } ${task.priority === 'high' ? 'priority-high' : task.priority === 'medium' ? 'priority-medium' : task.priority === 'low' ? 'priority-low' : ''}`}
                              >
                                <div className="flex items-center space-x-4 flex-1">
                                  <button
                                    onClick={() => handleToggleTask(task)}
                                    className="flex-shrink-0"
                                    aria-label={task.status === 'completed' ? 'Mark as pending' : 'Mark as completed'}
                                  >
                                    {task.status === 'completed' ? (
                                      <CheckCircle className="h-6 w-6 text-green-500" />
                                    ) : (
                                      <Circle className="h-6 w-6 text-gray-400 hover:text-primary-500" />
                                    )}
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <h3 className={`font-medium ${
                                      task.status === 'completed'
                                        ? 'text-gray-500 dark:text-gray-400 line-through'
                                        : 'text-gray-900 dark:text-white'
                                    }`}>
                                      {task.title}
                                    </h3>
                                    {task.description && (
                                      <p className="typography-caption text-gray-600 dark:text-gray-400 truncate">
                                        {task.description}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                                  <div className="flex flex-col text-xs text-gray-500 dark:text-gray-400">
                                    <div className="flex items-center">
                                      <Calendar className="h-3 w-3 mr-1" />
                                      <span className="sm:hidden">{formatDate(task.created_at).date}</span>
                                      <span className="hidden sm:block">{formatDate(task.created_at).date}</span>
                                    </div>
                                    <div className="flex items-center">
                                      <Clock className="h-3 w-3 mr-1" />
                                      <span className="sm:hidden">{formatDate(task.created_at).time}</span>
                                      <span className="hidden sm:block">{formatDate(task.created_at).time}</span>
                                    </div>
                                  </div>

                                  {task.due_date && (
                                    <div className="flex flex-col items-start sm:items-end text-xs text-gray-500 dark:text-gray-400">
                                      <div className="flex items-center">
                                        <Calendar className="h-3 w-3 mr-1" />
                                        <span className="sm:hidden">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                                        <span className="hidden sm:block">Due: {new Date(task.due_date).toLocaleDateString()}</span>
                                      </div>
                                    </div>
                                  )}

                                  <div className="flex flex-wrap items-center gap-1">
                                    {task.category && (
                                      <span className="inline-block px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-full">
                                        {task.category}
                                      </span>
                                    )}
                                    <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)} mr-1`}></div>
                                    <span className="text-xs font-medium capitalize">{task.priority}</span>
                                  </div>

                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                    aria-label="Delete task"
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                      </AnimatePresence>
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>
        </div>
      </div>

      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts
        onAddTask={handleAddTaskShortcut}
        onToggleView={handleToggleViewShortcut}
        onShowShortcuts={handleShowShortcuts}
      />
    </div>
  );
}