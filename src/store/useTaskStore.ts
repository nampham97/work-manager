import { create } from 'zustand';
import type { Task, DeepWorkState, AppState, TaskStatus } from '../types.js';
import { saveTasks, loadTasks } from '../lib/storage';
import { getWeekRange } from '../lib/date-utils';

interface TaskStore {
  tasks: Task[];
  deepWork: DeepWorkState;
  appState: AppState;
  deepWorkSessionsToday: number;
  lastSessionResetDate: string; // ISO date string for day tracking
  
  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  setTaskFocus: (id: string | null) => void;
  
  // Deep work actions
  startDeepWork: (taskId: string, targetMinutes?: number) => void;
  pauseDeepWork: () => void;
  resumeDeepWork: () => void;
  stopDeepWork: () => void;
  updateDeepWorkTime: () => void;
  
  // App state actions
  setCurrentView: (view: AppState['currentView']) => void;
  setWeeklyView: (view: AppState['weeklyView']) => void;
  toggleFocusMode: () => void;
  
  // Computed values
  getTodayTasks: () => Task[];
  getUpcomingTasks: () => Task[];
  getWeekTasks: (weekStart: Date) => Task[];
  getTasksByProject: (project: string) => Task[];
  getTasksByLabel: (label: string) => Task[];
  
  // Initialize
  loadTasks: () => void;
}

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const getTodayDateString = (): string => {
  const today = new Date();
  return `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
};

export const useTaskStore = create<TaskStore>((set, get) => {
  // Check if we need to reset session counter for new day
  const todayStr = getTodayDateString();
  const stored = typeof window !== 'undefined' ? localStorage.getItem('deepWorkSessions') : null;
  let sessionsToday = 0;
  let lastResetDate = todayStr;
  
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.date === todayStr) {
        sessionsToday = parsed.count || 0;
        lastResetDate = parsed.date;
      }
    } catch (e) {
      // Ignore parse errors
    }
  }

  return {
    tasks: [],
    deepWork: {
      isActive: false,
      isPaused: false,
      elapsedMinutes: 0,
      targetMinutes: 45, // Default to 45 minutes
    },
    appState: {
      currentView: 'my-day',
      weeklyView: 'this-week',
      isFocusMode: false,
    },
    deepWorkSessionsToday: sessionsToday,
    lastSessionResetDate: lastResetDate,
    
    addTask: (taskData) => {
      const newTask: Task = {
        ...taskData,
        id: generateId(),
        status: 'pending',
        createdAt: new Date(),
        labels: taskData.labels || [],
      };
      
      set((state) => {
        const newTasks = [...state.tasks, newTask];
        saveTasks(newTasks);
        return { tasks: newTasks };
      });
    },
  
  updateTask: (id, updates) => {
    set((state) => {
      const newTasks = state.tasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task
      );
      saveTasks(newTasks);
      return { tasks: newTasks };
    });
  },
  
  deleteTask: (id) => {
    set((state) => {
      const newTasks = state.tasks.filter((task) => task.id !== id);
      saveTasks(newTasks);
      return { tasks: newTasks };
    });
  },
  
  toggleTaskComplete: (id) => {
    set((state) => {
      const newTasks = state.tasks.map((task) => {
        if (task.id === id) {
          const isCompleted = task.status === 'completed';
          return {
            ...task,
            status: (isCompleted ? 'pending' : 'completed') as TaskStatus,
            completedAt: isCompleted ? undefined : new Date(),
          };
        }
        return task;
      });
      saveTasks(newTasks);
      return { tasks: newTasks };
    });
  },
  
  setTaskFocus: (id) => {
    set((state) => {
      const newTasks = state.tasks.map((task) => ({
        ...task,
        status: (task.id === id ? 'in-progress' : task.status === 'in-progress' ? 'pending' : task.status) as TaskStatus,
      }));
      saveTasks(newTasks);
      return { tasks: newTasks };
    });
  },
  
  startDeepWork: (taskId, targetMinutes = 45) => {
    // Reset session counter if new day
    const todayStr = getTodayDateString();
    const state = get();
    if (state.lastSessionResetDate !== todayStr) {
      set({
        deepWorkSessionsToday: 0,
        lastSessionResetDate: todayStr,
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('deepWorkSessions', JSON.stringify({ date: todayStr, count: 0 }));
      }
    }

    set({
      deepWork: {
        isActive: true,
        isPaused: false,
        currentTaskId: taskId,
        startTime: new Date(),
        elapsedMinutes: 0, // Reset when starting again
        targetMinutes,
      },
    });
    
    // Update task status
    get().setTaskFocus(taskId);
  },

  pauseDeepWork: () => {
    const state = get();
    if (state.deepWork.isActive && !state.deepWork.isPaused) {
      // Save current elapsed time before pausing
      const elapsed = state.deepWork.startTime
        ? Math.floor((new Date().getTime() - state.deepWork.startTime.getTime()) / 60000)
        : state.deepWork.elapsedMinutes;
      
      set({
        deepWork: {
          ...state.deepWork,
          isPaused: true,
          isActive: false,
          elapsedMinutes: elapsed,
        },
      });
    }
  },

  resumeDeepWork: () => {
    const state = get();
    if (state.deepWork.isPaused && state.deepWork.currentTaskId) {
      set({
        deepWork: {
          ...state.deepWork,
          isPaused: false,
          isActive: true,
          startTime: new Date(), // Reset start time for continued counting
        },
      });
    }
  },
  
  stopDeepWork: () => {
    const state = get();
    const elapsed = state.deepWork.startTime && !state.deepWork.isPaused
      ? Math.floor((new Date().getTime() - state.deepWork.startTime.getTime()) / 60000)
      : state.deepWork.elapsedMinutes;

    if (state.deepWork.currentTaskId && elapsed > 0) {
      // Update task with actual time spent
      const task = state.tasks.find(t => t.id === state.deepWork.currentTaskId);
      if (task) {
        get().updateTask(state.deepWork.currentTaskId, {
          actualMinutes: (task.actualMinutes || 0) + elapsed,
        });
      }
    }
    
    set({
      deepWork: {
        isActive: false,
        isPaused: false,
        currentTaskId: undefined,
        startTime: undefined,
        elapsedMinutes: 0,
        targetMinutes: 45,
      },
    });
  },
  
  updateDeepWorkTime: () => {
    const state = get();
    if (state.deepWork.isActive && state.deepWork.startTime && !state.deepWork.isPaused) {
      const elapsed = Math.floor(
        (new Date().getTime() - state.deepWork.startTime.getTime()) / 60000
      );
      
      // Auto-pause when reaching 45 minutes
      if (elapsed >= state.deepWork.targetMinutes) {
        // Increment session counter
        const todayStr = getTodayDateString();
        const newSessions = state.deepWorkSessionsToday + 1;
        
        set({
          deepWork: {
            ...state.deepWork,
            isActive: false,
            isPaused: true,
            elapsedMinutes: state.deepWork.targetMinutes,
          },
          deepWorkSessionsToday: newSessions,
          lastSessionResetDate: todayStr,
        });

        // Save to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('deepWorkSessions', JSON.stringify({ 
            date: todayStr, 
            count: newSessions 
          }));
        }
      } else {
        set({
          deepWork: {
            ...state.deepWork,
            elapsedMinutes: elapsed,
          },
        });
      }
    }
  },
  
  getElapsedMinutes: () => {
    const state = get();
    if (state.deepWork.isActive && state.deepWork.startTime) {
      return Math.floor(
        (new Date().getTime() - state.deepWork.startTime.getTime()) / 60000
      );
    }
    return 0;
  },
  
  setCurrentView: (view) => {
    set((state) => ({
      appState: { ...state.appState, currentView: view },
    }));
  },
  
  setWeeklyView: (view) => {
    set((state) => ({
      appState: { ...state.appState, weeklyView: view },
    }));
  },
  
  toggleFocusMode: () => {
    set((state) => ({
      appState: { ...state.appState, isFocusMode: !state.appState.isFocusMode },
    }));
  },
  
  getTodayTasks: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return get().tasks.filter((task) => {
      // Tasks without dueDate are treated as today's tasks
      if (!task.dueDate) return true;
      const taskDate = new Date(task.dueDate);
      taskDate.setHours(0, 0, 0, 0);
      return taskDate >= today && taskDate < tomorrow;
    });
  },
  
  getUpcomingTasks: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return get().tasks
      .filter((task) => task.dueDate && new Date(task.dueDate) >= today)
      .sort((a, b) => {
        const dateA = a.dueDate?.getTime() || 0;
        const dateB = b.dueDate?.getTime() || 0;
        return dateA - dateB;
      });
  },
  
  getWeekTasks: (weekStart) => {
    const { end } = getWeekRange(weekStart);
    return get().tasks.filter((task) => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= weekStart && taskDate <= end;
    });
  },
  
  getTasksByProject: (project) => {
    return get().tasks.filter((task) => task.project === project);
  },
  
  getTasksByLabel: (label) => {
    return get().tasks.filter((task) => task.labels.includes(label));
  },
  
  loadTasks: () => {
    const loadedTasks = loadTasks();
    set({ tasks: loadedTasks });
  },
};
});

// Initialize on load
if (typeof window !== 'undefined') {
  useTaskStore.getState().loadTasks();
}

