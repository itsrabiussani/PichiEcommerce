import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  glass?: boolean;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  glass = true,
  hoverEffect = true,
  className = '',
  ...props
}) => {
  return (
    <motion.div
      whileHover={hoverEffect ? { y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`rounded-3xl border transition-colors duration-300 ${
        glass
          ? 'bg-slate-900/80 backdrop-blur-md border-slate-800 hover:border-purple-500/40 shadow-xl'
          : 'bg-slate-900 border-slate-800'
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};
