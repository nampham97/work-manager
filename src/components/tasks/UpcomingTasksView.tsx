import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TaskList } from './TaskList';
import type { Task } from '../../types';
import { format, isToday, isTomorrow, differenceInDays, startOfDay } from 'date-fns';
import { Calendar, Clock } from 'lucide-react';

interface UpcomingTasksViewProps {
  tasks: Task[];
}

export const UpcomingTasksView = ({ tasks }: UpcomingTasksViewProps) => {
  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    const today = startOfDay(new Date());

    tasks.forEach((task) => {
      if (!task.dueDate) {
        // Tasks without due date go to "No Date" group
        if (!groups['no-date']) {
          groups['no-date'] = [];
        }
        groups['no-date'].push(task);
        return;
      }

      const taskDate = startOfDay(new Date(task.dueDate));
      const daysDiff = differenceInDays(taskDate, today);

      let groupKey: string;
      if (isToday(taskDate)) {
        groupKey = 'today';
      } else if (isTomorrow(taskDate)) {
        groupKey = 'tomorrow';
      } else if (daysDiff > 0 && daysDiff <= 7) {
        groupKey = format(taskDate, 'yyyy-MM-dd');
      } else if (daysDiff > 7) {
        groupKey = 'later';
      } else {
        groupKey = 'overdue';
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(task);
    });

    // Sort tasks within each group by priority and due date
    Object.keys(groups).forEach((key) => {
      groups[key].sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
        if (priorityDiff !== 0) return priorityDiff;

        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.getTime() - b.dueDate.getTime();
      });
    });

    return groups;
  }, [tasks]);

  const getGroupLabel = (key: string): { label: string; icon?: JSX.Element; color: string } => {
    switch (key) {
      case 'overdue':
        return {
          label: 'Quá hạn',
          icon: <Clock size={14} />,
          color: 'text-sunset-orange',
        };
      case 'today':
        return {
          label: 'Hôm nay',
          icon: <Calendar size={14} />,
          color: 'text-electric-teal',
        };
      case 'tomorrow':
        return {
          label: 'Ngày mai',
          icon: <Calendar size={14} />,
          color: 'text-champagne-gold',
        };
      case 'later':
        return {
          label: 'Sau này',
          icon: <Calendar size={14} />,
          color: 'text-white/60',
        };
      case 'no-date':
        return {
          label: 'Chưa có ngày',
          icon: <Calendar size={14} />,
          color: 'text-white/40',
        };
      default:
        const date = new Date(key);
        const daysDiff = differenceInDays(date, startOfDay(new Date()));
        if (daysDiff <= 7) {
          return {
            label: format(date, 'EEEE, dd/MM'),
            icon: <Calendar size={14} />,
            color: 'text-white/70',
          };
        }
        return {
          label: format(date, 'dd/MM/yyyy'),
          icon: <Calendar size={14} />,
          color: 'text-white/70',
        };
    }
  };

  const dateKeys = Object.keys(groupedTasks).filter(k => 
    !['overdue', 'today', 'tomorrow', 'later', 'no-date'].includes(k)
  ).sort();
  
  const groupOrder = [
    'overdue',
    'today',
    'tomorrow',
    ...dateKeys,
    'later',
    'no-date'
  ].filter(key => groupedTasks[key] && groupedTasks[key].length > 0);

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="mx-auto mb-4 text-white/20" size={48} />
        <p className="text-white/40 mb-2">Chưa có công việc sắp tới</p>
        <p className="text-white/30 text-sm">Thêm công việc với due date để xem ở đây</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groupOrder.map((key) => {
        const groupTasks = groupedTasks[key];
        if (!groupTasks || groupTasks.length === 0) return null;

        const { label, icon, color } = getGroupLabel(key);
        const isOverdue = key === 'overdue';

        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-6"
          >
            <div className={`flex items-center gap-2 mb-4 ${isOverdue ? 'text-sunset-orange' : ''}`}>
              {icon}
              <h3 className={`text-sm font-semibold ${isOverdue ? 'text-sunset-orange' : color}`}>
                {label}
              </h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                isOverdue 
                  ? 'bg-sunset-orange/20 text-sunset-orange' 
                  : 'bg-white/10 text-white/60'
              }`}>
                {groupTasks.length}
              </span>
            </div>
            <TaskList tasks={groupTasks} />
          </motion.div>
        );
      })}
    </div>
  );
};

