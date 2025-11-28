import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles } from 'lucide-react';
import { useTaskStore } from '../../store/useTaskStore';
import { parseTaskInput, createTaskFromParsed } from '../../lib/nlp-parser';
import { formatTaskDate } from '../../lib/date-utils';

export const SmartCapture = () => {
  const [input, setInput] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof parseTaskInput> | null>(null);
  const addTask = useTaskStore((state) => state.addTask);

  const handleInputChange = (value: string) => {
    setInput(value);
    if (value.trim()) {
      const parsed = parseTaskInput(value);
      setPreview(parsed);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = () => {
    if (!input.trim()) return;

    const parsed = parseTaskInput(input);
    const taskData = createTaskFromParsed(parsed);
    addTask(taskData);
    
    setInput('');
    setPreview(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative mb-6">
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
          <Sparkles size={20} />
        </div>
        <motion.input
          type="text"
          value={input || ''}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What's your main focus today?"
          className="w-full pl-12 pr-4 py-4 bg-white/5 border-2 border-electric-teal/30 rounded-xl 
                     text-white placeholder-white/40 focus:outline-none focus:border-electric-teal 
                     focus:bg-white/10 transition-all duration-300 backdrop-blur-sm"
          whileFocus={{ scale: 1.01 }}
        />
        {input.trim() && (
          <motion.button
            onClick={handleSubmit}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-electric-teal rounded-lg 
                       text-white hover:bg-electric-teal/80 transition-colors"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Plus size={20} />
          </motion.button>
        )}
      </div>

      <AnimatePresence>
        {preview && preview.title && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-3 glass-card p-3 text-sm"
          >
            <div className="flex items-center gap-2 text-white/80">
              <span className="font-medium">{preview.title}</span>
              {preview.priority && (
                <span className="px-2 py-0.5 bg-sunset-orange/20 text-sunset-orange rounded text-xs">
                  P: {preview.priority === 'high' ? 'Cao' : preview.priority === 'medium' ? 'Trung bình' : 'Thấp'}
                </span>
              )}
              {preview.dueDate && (
                <span className="px-2 py-0.5 bg-electric-teal/20 text-electric-teal rounded text-xs">
                  {formatTaskDate(preview.dueDate)}
                </span>
              )}
              {preview.labels.length > 0 && (
                <div className="flex gap-1">
                  {preview.labels.map((label) => (
                    <span key={label} className="px-2 py-0.5 bg-white/10 text-white/60 rounded text-xs">
                      #{label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Priority Help Text */}
      <div className="mt-2 text-xs text-white/40">
        <span>Tip: Thêm priority bằng cách gõ </span>
        <span className="text-electric-teal">p:cao</span>
        <span>, </span>
        <span className="text-electric-teal">p:trung bình</span>
        <span>, hoặc </span>
        <span className="text-electric-teal">p:thấp</span>
      </div>
    </div>
  );
};

