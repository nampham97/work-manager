import type { Task } from '../types.js';

const STORAGE_KEY = 'obsidian-flow-tasks';

interface SerializedTask {
  id: string;
  title: string;
  description?: string;
  priority: string;
  status: string;
  dueDate?: string;
  labels: string[];
  project?: string;
  createdAt: string;
  completedAt?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
}

export const saveTasks = (tasks: Task[]): void => {
  try {
    const serialized = JSON.stringify(tasks.map(task => ({
      ...task,
      dueDate: task.dueDate?.toISOString(),
      createdAt: task.createdAt.toISOString(),
      completedAt: task.completedAt?.toISOString(),
    })));
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    console.error('Failed to save tasks:', error);
  }
};

export const loadTasks = (): Task[] => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return [];
    
    const parsed = JSON.parse(serialized);
    return (parsed as SerializedTask[]).map((task): Task => ({
      ...task,
      priority: task.priority as Task['priority'],
      status: task.status as Task['status'],
      dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
      createdAt: new Date(task.createdAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
    }));
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return [];
  }
};

