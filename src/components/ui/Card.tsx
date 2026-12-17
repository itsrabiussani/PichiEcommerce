import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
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
    <div
      className={`rounded-2xl border border-[#1A1A1A]/10 transition-[border-color,box-shadow,transform] duration-200 ${
        glass ? 'bg-white' : 'bg-[#F3EFE8]'
      } ${hoverEffect ? 'hover:-translate-y-0.5 hover:border-[#1A1A1A]/20 hover:shadow-[0_12px_28px_-12px_rgba(26,26,26,0.12)]' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
