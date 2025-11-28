import { Sidebar } from './components/layout/Sidebar';
import { MainContent } from './components/layout/MainContent';
import { WeeklyPanel } from './components/layout/WeeklyPanel';
import { useEffect } from 'react';
import { useTaskStore } from './store/useTaskStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function App() {
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const { appState } = useTaskStore();
  useKeyboardShortcuts();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return (
    <div className={`flex h-screen overflow-hidden bg-deep-charcoal transition-all duration-300 ${
      appState.isFocusMode ? 'focus-mode' : ''
    }`}>
      {!appState.isFocusMode && <Sidebar />}
      <MainContent />
      {!appState.isFocusMode && <WeeklyPanel />}
    </div>
  );
}

export default App;
