import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { getWeekRange, getWeekDays, getNextWeekStart } from '../../lib/date-utils';
import { useTaskStore } from '../../store/useTaskStore';
import { format } from 'date-fns';

export const WeeklyVelocityChart = () => {
  const { appState, tasks } = useTaskStore();
  const { weeklyView } = appState;

  const currentWeekStart = getWeekRange().start;
  const weekStart = weeklyView === 'this-week' 
    ? currentWeekStart 
    : getNextWeekStart(currentWeekStart);

  const weekDays = getWeekDays(weekStart);

  const dayData = useMemo(() => {
    return weekDays.map((day) => {
      const dayTasks = tasks.filter((task) => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate);
        taskDate.setHours(0, 0, 0, 0);
        const dayStart = new Date(day);
        dayStart.setHours(0, 0, 0, 0);
        return taskDate.getTime() === dayStart.getTime();
      });

      const total = dayTasks.length;
      const completed = dayTasks.filter(t => t.status === 'completed').length;
      const completionRate = total > 0 ? (completed / total) * 100 : 0;
      
      // Height based on total tasks (max 10 tasks = 100% height)
      const heightPercent = Math.min((total / 10) * 100, 100);

      // Color based on completion rate
      let color = '#00C2CB'; // Electric Teal (good)
      if (completionRate < 50) color = '#FF5F3D'; // Sunset Orange (needs attention)
      else if (completionRate < 80) color = '#D4AF37'; // Champagne Gold (moderate)

      return {
        day,
        total,
        completed,
        completionRate,
        heightPercent,
        color,
      };
    });
  }, [weekStart, tasks]);

  const maxHeight = 120; // Max height in pixels

  return (
    <div className="glass-card p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white/90">Weekly Velocity & Insights</h3>
      </div>

      {dayData.every(d => d.total === 0) ? (
        <div className="py-8 text-center">
          <p className="text-white/40 text-sm mb-2">Chưa có dữ liệu cho tuần này</p>
          <p className="text-white/30 text-xs">Thêm công việc với due date để xem thống kê</p>
        </div>
      ) : (
        <div className="flex items-end justify-between gap-2 h-32">
          {dayData.map((data, index) => (
          <motion.div
            key={data.day.toISOString()}
            className="flex-1 flex flex-col items-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            {/* Bar */}
            <div className="relative w-full flex items-end justify-center" style={{ height: maxHeight }}>
              <motion.div
                className="w-full rounded-t-lg relative overflow-hidden group cursor-pointer"
                style={{
                  height: `${data.heightPercent}%`,
                  backgroundColor: data.color,
                  minHeight: data.total > 0 ? '8px' : '0',
                }}
                initial={{ height: 0 }}
                animate={{ height: `${data.heightPercent}%` }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
              >
                {/* Tooltip on hover */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-black/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                    <div>Tổng: {data.total}</div>
                    <div>Hoàn thành: {data.completed}</div>
                    <div>{Math.round(data.completionRate)}%</div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Day Label */}
            <span className="text-xs text-white/60 font-medium">
              {format(data.day, 'EEE').substring(0, 3)}
            </span>
          </motion.div>
        ))}
        </div>
      )}
    </div>
  );
};

