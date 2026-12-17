import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'crimson' | 'gold' | 'emerald' | 'amber' | 'neon' | 'pink' | 'cyan';
  icon?: React.ReactNode;
  pulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  icon,
  pulse = false,
  className = '',
}) => {
  const variantStyles = {
    neutral: 'bg-[#F3EFE8] text-[#4A4742] border-[#1A1A1A]/10',
    crimson: 'bg-[#9E2A2B]/10 text-[#9E2A2B] border-[#9E2A2B]/20',
    gold: 'bg-[#B58938]/12 text-[#8A6420] border-[#B58938]/30',
    emerald: 'bg-[#1F6F50]/10 text-[#1F6F50] border-[#1F6F50]/20',
    amber: 'bg-[#9A5B13]/10 text-[#9A5B13] border-[#9A5B13]/20',
    neon: 'bg-[#1A1A1A] text-[#FAF8F5] border-[#1A1A1A]',
    pink: 'bg-[#9E2A2B]/10 text-[#9E2A2B] border-[#9E2A2B]/20',
    cyan: 'bg-[#F3EFE8] text-[#4A4742] border-[#1A1A1A]/15',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide border ${variantStyles[variant]} ${className}`}
    >
      {pulse && <span className="w-1.5 h-1.5 rounded-full bg-[#9E2A2B]" aria-hidden="true" />}
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
