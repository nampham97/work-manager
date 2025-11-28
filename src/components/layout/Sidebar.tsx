import { Home, Calendar, FolderKanban, Tag, Settings, User } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';
import { motion } from 'framer-motion';
import type { AppState } from '../../types.js';

const menuItems = [
  { id: 'my-day', label: 'My Day', icon: Home },
  { id: 'upcoming', label: 'Upcoming', icon: Calendar },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'labels', label: 'Labels', icon: Tag },
];

export const Sidebar = () => {
  const { appState, setCurrentView } = useTaskStore();
  const currentView = appState.currentView;

  return (
    <div className="w-[15%] min-w-[200px] h-screen flex flex-col bg-deep-charcoal border-r border-white/10">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-electric-teal to-gray-600 rounded-lg rotate-45"></div>
            <div className="absolute inset-0.5 bg-deep-charcoal rounded-lg"></div>
          </div>
          <h1 className="text-xl font-bold text-gradient-teal">NPD Work</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <motion.button
              key={item.id}
              onClick={() => setCurrentView(item.id as AppState['currentView'])}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-electric-teal/20 text-electric-teal glow-teal'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-white/10">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all">
          <User size={20} />
          <span className="font-medium">Settings</span>
          <Settings size={16} className="ml-auto" />
        </button>
      </div>
    </div>
  );
};

