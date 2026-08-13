import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neon' | 'pink' | 'cyan' | 'emerald' | 'amber';
  icon?: React.ReactNode;
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neon',
  icon,
  pulse = false,
}) => {
  const variantStyles = {
    neon: 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-pink-400/30',
    pink: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black tracking-wider border shadow-md ${variantStyles[variant]}`}
    >
      {pulse && <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-ping" />}
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
