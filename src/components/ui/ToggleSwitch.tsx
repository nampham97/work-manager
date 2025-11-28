import { motion } from 'framer-motion';

interface ToggleSwitchProps {
  leftLabel: string;
  rightLabel: string;
  isLeft: boolean;
  onChange: (isLeft: boolean) => void;
}

export const ToggleSwitch = ({ leftLabel, rightLabel, isLeft, onChange }: ToggleSwitchProps) => {
  // If labels are empty, render as simple toggle switch
  if (!leftLabel && !rightLabel) {
    return (
      <button
        onClick={() => onChange(!isLeft)}
        className="relative w-14 h-7 bg-white/10 rounded-full border border-white/20 focus:outline-none focus:ring-2 focus:ring-electric-teal/50 transition-all"
      >
        <motion.div
          className="absolute top-0.5 left-0.5 w-6 h-6 bg-sunset-orange rounded-full shadow-md"
          initial={false}
          animate={{
            x: isLeft ? 0 : 28,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </button>
    );
  }

  return (
    <div className="relative inline-flex items-center bg-white/5 rounded-lg p-1 border border-white/10">
      <button
        onClick={() => onChange(true)}
        className={`relative px-4 py-2 text-sm font-medium transition-all duration-300 z-10 ${
          isLeft ? 'text-white' : 'text-white/50'
        }`}
      >
        {leftLabel}
      </button>
      <button
        onClick={() => onChange(false)}
        className={`relative px-4 py-2 text-sm font-medium transition-all duration-300 z-10 ${
          !isLeft ? 'text-white' : 'text-white/50'
        }`}
      >
        {rightLabel}
      </button>
      <motion.div
        className="absolute top-1 bottom-1 bg-sunset-orange/30 rounded-md"
        initial={false}
        animate={{
          left: isLeft ? '4px' : '50%',
          right: isLeft ? '50%' : '4px',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      />
    </div>
  );
};

