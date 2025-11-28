import { SmartCapture } from '../tasks/SmartCapture';
import { TaskList } from '../tasks/TaskList';
import { useTaskStore } from '../../store/useTaskStore';
import { Focus, X } from 'lucide-react';
import { UpcomingTasksView } from '../tasks/UpcomingTasksView';

export const MainContent = () => {
  const { appState, getTodayTasks, getUpcomingTasks, toggleFocusMode } = useTaskStore();
  
  const getCurrentTasks = () => {
    switch (appState.currentView) {
      case 'my-day':
        return getTodayTasks();
      case 'upcoming':
        return getUpcomingTasks();
      case 'projects':
        return []; // Will be handled separately
      case 'labels':
        return []; // Will be handled separately
      default:
        return getTodayTasks();
    }
  };

  const tasks = getCurrentTasks();
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  return (
    <div className="flex-1 h-screen overflow-y-auto scrollbar-hide bg-deep-charcoal">
      <div className="max-w-4xl mx-auto p-8">
        {/* Focus Mode Toggle */}
        {!appState.isFocusMode && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={toggleFocusMode}
              className="flex items-center gap-2 px-4 py-2 glass-card text-sm text-white/70 hover:text-white transition-all"
              title="Focus Mode (Cmd+Shift+F)"
            >
              <Focus size={16} />
              Focus Mode
            </button>
          </div>
        )}

        {/* Exit Focus Mode Button */}
        {appState.isFocusMode && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={toggleFocusMode}
              className="flex items-center gap-2 px-4 py-2 glass-card text-sm text-white/70 hover:text-white transition-all"
              title="Exit Focus Mode (Esc)"
            >
              <X size={16} />
              Exit Focus Mode
            </button>
          </div>
        )}

        {/* Today's Focus Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white/90 mb-2">
            {appState.currentView === 'my-day' && "Today's Focus"}
            {appState.currentView === 'upcoming' && 'Upcoming Tasks'}
            {appState.currentView === 'projects' && 'Projects'}
            {appState.currentView === 'labels' && 'Labels'}
          </h2>
          <p className="text-white/60 text-sm">
            {appState.currentView === 'my-day' && 'Tập trung vào những gì quan trọng nhất hôm nay'}
            {appState.currentView === 'upcoming' && 'Các công việc sắp tới'}
          </p>
        </div>

        {/* Smart Capture */}
        {appState.currentView === 'my-day' && <SmartCapture />}

        {/* Upcoming View - Grouped by Date */}
        {appState.currentView === 'upcoming' ? (
          <UpcomingTasksView tasks={tasks} />
        ) : (
          <>
            {/* In Progress Tasks */}
            {inProgressTasks.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-electric-teal mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-electric-teal rounded-full animate-pulse"></span>
                  Đang thực hiện
                </h3>
                <TaskList tasks={inProgressTasks} />
              </div>
            )}

            {/* Pending Tasks */}
            {pendingTasks.length > 0 && (
              <div className="mb-6">
                {inProgressTasks.length > 0 && (
                  <h3 className="text-sm font-semibold text-white/60 mb-3">Chờ xử lý</h3>
                )}
                <TaskList tasks={pendingTasks} />
              </div>
            )}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-white/40 mb-3">Hoàn thành</h3>
                <TaskList tasks={completedTasks} />
              </div>
            )}

            {/* Empty State */}
            {tasks.length === 0 && (
              <div className="text-center py-12">
                <p className="text-white/40 mb-4">Chưa có công việc nào</p>
                {appState.currentView === 'my-day' && (
                  <p className="text-white/30 text-sm">Sử dụng thanh nhập phía trên để tạo công việc mới</p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

