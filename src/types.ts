export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate?: Date;
  labels: string[];
  project?: string;
  createdAt: Date;
  completedAt?: Date;
  estimatedMinutes?: number;
  actualMinutes?: number;
}

export interface WeeklyData {
  weekStart: Date;
  tasks: Task[];
  completedCount: number;
  totalCount: number;
}

export interface DeepWorkState {
  isActive: boolean;
  isPaused: boolean;
  currentTaskId?: string;
  startTime?: Date;
  elapsedMinutes: number;
  targetMinutes: number;
}

export interface AppState {
  currentView: 'my-day' | 'upcoming' | 'projects' | 'labels';
  weeklyView: 'this-week' | 'next-week';
  isFocusMode: boolean;
}

