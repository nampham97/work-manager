import { AnimatePresence } from 'framer-motion';
import { TaskCard } from './TaskCard';
import type { Task } from '../../types.js';
import { useTaskStore } from '../../store/useTaskStore';

interface TaskListProps {
  tasks: Task[];
  emptyMessage?: string;
}

export const TaskList = ({ tasks, emptyMessage = 'Không có công việc nào' }: TaskListProps) => {
  const { deepWork } = useTaskStore();

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-white/40">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="popLayout">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            isFocused={deepWork.currentTaskId === task.id}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

