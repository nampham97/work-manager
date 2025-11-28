import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: 'teal' | 'orange' | 'gold' | 'none';
  onClick?: () => void;
}

export const GlassCard = ({ 
  children, 
  className = '', 
  hover = false,
  glow = 'none',
  onClick 
}: GlassCardProps) => {
  const glowClass = glow !== 'none' ? `glow-${glow}` : '';
  
  return (
    <motion.div
      className={`glass-card ${glowClass} ${hover ? 'glass-card-hover' : ''} ${className}`}
      onClick={onClick}
      whileHover={hover ? { scale: 1.02 } : {}}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

