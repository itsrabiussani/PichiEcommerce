import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'neon';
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
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'relative inline-flex items-center justify-center font-semibold rounded-xl transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]';

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-xs sm:text-sm gap-2',
    lg: 'px-7 py-3.5 text-sm sm:text-base gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-[#1A1A1A] hover:bg-[#9E2A2B] text-[#FAF8F5] border border-transparent shadow-sm',
    accent:
      'bg-[#9E2A2B] hover:bg-[#822021] text-[#FAF8F5] border border-transparent shadow-sm',
    neon:
      'bg-[#9E2A2B] hover:bg-[#822021] text-[#FAF8F5] border border-transparent shadow-sm',
    secondary:
      'bg-[#F3EFE8] hover:bg-[#EAE4DA] text-[#1A1A1A] border border-[#1A1A1A]/15',
    outline:
      'bg-transparent hover:bg-[#F3EFE8] text-[#1A1A1A] border border-[#1A1A1A]/20 hover:border-[#1A1A1A]/40',
    ghost:
      'bg-transparent hover:bg-[#F3EFE8] text-[#4A4742] hover:text-[#1A1A1A] border border-transparent',
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      <span className="flex items-center justify-center gap-2">
        {children}
        {icon && <span className="shrink-0">{icon}</span>}
      </span>
    </button>
  );
};
