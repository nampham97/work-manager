import { motion } from 'framer-motion';
import { useTaskStore } from '../../store/useTaskStore';
import { useMemo } from 'react';
import { format } from 'date-fns';

export const Pipeline = () => {
  const { tasks } = useTaskStore();

  const upcomingMilestones = useMemo(() => {
    const now = new Date();
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    return tasks
      .filter((task) => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        return dueDate >= now && dueDate <= nextWeek && task.status !== 'completed';
      })
      .sort((a, b) => {
        const dateA = a.dueDate?.getTime() || 0;
        const dateB = b.dueDate?.getTime() || 0;
        return dateA - dateB;
      })
      .slice(0, 5);
  }, [tasks]);

  if (upcomingMilestones.length === 0) {
    return (
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-white/90 mb-4">The Pipeline</h3>
        <p className="text-white/40 text-sm mb-2">Chưa có công việc nào sắp tới</p>
        <p className="text-white/30 text-xs">Thêm công việc với due date trong 7 ngày tới để xem ở đây</p>
      </div>
    );
  }

  const formatDueDate = (date: Date): string => {
    return format(date, 'EEE'); // Returns "Mon", "Tue", etc.
  };

  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold text-white/90 mb-4">The Pipeline</h3>
      <div className="space-y-3">
        {upcomingMilestones.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start gap-3 group cursor-pointer hover:bg-white/5 p-2 rounded-lg transition-colors"
          >
            {/* Diamond icon */}
            <div 
              className="mt-2 flex-shrink-0 bg-sunset-orange" 
              style={{
                width: '6px',
                height: '6px',
                transform: 'rotate(45deg)',
              }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-white/90 font-medium text-sm group-hover:text-white transition-colors">
                {task.title}
                {task.dueDate && (
                  <span className="text-white/60 font-normal"> (Due {formatDueDate(task.dueDate)})</span>
                )}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

