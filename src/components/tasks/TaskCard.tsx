import { motion } from 'framer-motion';
import { Play, Check, Trash2, Clock } from 'lucide-react';
import type { Task, Priority } from '../../types.js';
import { useTaskStore } from '../../store/useTaskStore';
import { formatTaskDate, formatTime } from '../../lib/date-utils';
import { GlassCard } from '../ui/GlassCard';

interface TaskCardProps {
  task: Task;
  isFocused?: boolean;
}

const priorityColors: Record<Priority, { bg: string; text: string; label: string }> = {
  high: { bg: 'bg-sunset-orange/20', text: 'text-sunset-orange', label: 'Cao' },
  medium: { bg: 'bg-champagne-gold/20', text: 'text-champagne-gold', label: 'Trung bình' },
  low: { bg: 'bg-white/10', text: 'text-white/60', label: 'Thấp' },
};

export const TaskCard = ({ task, isFocused = false }: TaskCardProps) => {
  const { toggleTaskComplete, setTaskFocus, startDeepWork, deleteTask, deepWork } = useTaskStore();
  const priority = priorityColors[task.priority];
  const isCompleted = task.status === 'completed';
  const isInProgress = task.status === 'in-progress' || deepWork.currentTaskId === task.id;

  const handleComplete = () => {
    toggleTaskComplete(task.id);
  };

  const handleFocus = () => {
    if (isInProgress) {
      useTaskStore.getState().stopDeepWork();
    } else {
      setTaskFocus(task.id);
      startDeepWork(task.id, task.estimatedMinutes || 25);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ 
        opacity: isCompleted ? 0.6 : 1, 
        y: 0,
        scale: isCompleted ? 0.98 : 1,
      }}
      exit={{ opacity: 0, scale: 0.95, x: -20 }}
      layout
      transition={{ 
        layout: { duration: 0.3 },
        opacity: { duration: 0.2 }
      }}
    >
      <GlassCard
        className={`p-4 mb-3 ${isFocused || isInProgress ? 'glow-teal border-electric-teal/50' : ''} ${
          isCompleted ? 'opacity-60' : ''
        }`}
        hover
        glow={isInProgress ? 'teal' : 'none'}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={handleComplete}
            className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
              isCompleted
                ? 'bg-electric-teal border-electric-teal'
                : 'border-white/30 hover:border-electric-teal'
            }`}
          >
            {isCompleted && <Check size={14} className="text-white" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3
              className={`font-medium mb-1 ${
                isCompleted ? 'line-through text-white/50' : 'text-white/90'
              }`}
            >
              {task.title}
            </h3>
            
            {task.description && (
              <p className="text-sm text-white/60 mb-2">{task.description}</p>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              {/* Priority Badge */}
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${priority.bg} ${priority.text}`}>
                P: {priority.label}
              </span>

              {/* Due Date */}
              {task.dueDate && (
                <span className="flex items-center gap-1 text-xs text-white/60">
                  <Clock size={12} />
                  {formatTaskDate(task.dueDate)}
                  {task.dueDate.getHours() > 0 && ` ${formatTime(task.dueDate)}`}
                </span>
              )}

              {/* Labels */}
              {task.labels.map((label) => (
                <span
                  key={label}
                  className="px-2 py-0.5 bg-white/10 text-white/60 rounded text-xs"
                >
                  #{label}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {!isCompleted && (
              <button
                onClick={handleFocus}
                className={`p-2 rounded-lg transition-all ${
                  isInProgress
                    ? 'bg-electric-teal/20 text-electric-teal'
                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
                title={isInProgress ? 'Dừng tập trung' : 'Bắt đầu tập trung'}
              >
                <Play size={16} fill={isInProgress ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              onClick={() => deleteTask(task.id)}
              className="p-2 rounded-lg bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60 transition-all"
              title="Xóa"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

