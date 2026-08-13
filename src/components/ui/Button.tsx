import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'neon';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  className = '',
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-black rounded-2xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer overflow-hidden animated-border-hover';

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-6 py-3 text-xs sm:text-sm gap-2',
    lg: 'px-8 py-4 text-sm sm:text-base gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white shadow-xl shadow-purple-600/30 border border-white/20 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]',
    secondary:
      'bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700/80 hover:border-pink-500/60 shadow-lg',
    outline:
      'bg-slate-950/80 hover:bg-slate-900 text-pink-300 hover:text-white border-2 border-pink-500/50 hover:border-pink-400 shadow-md',
    neon:
      'bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black shadow-xl shadow-cyan-500/30 border border-cyan-300/40',
    ghost:
      'bg-transparent hover:bg-slate-900/80 text-slate-300 hover:text-white border border-transparent hover:border-slate-800',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -1 }}
      whileTap={{ scale: 0.96 }}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">
        {children}
        {icon && <span className="shrink-0">{icon}</span>}
      </span>
      <span className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.button>
  );
};
