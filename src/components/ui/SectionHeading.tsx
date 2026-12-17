import React from 'react';

interface SectionHeadingProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  title: string;
  subtitle?: string;
  centered?: boolean;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  badgeIcon,
  title,
  subtitle,
  centered = false,
}) => {
  return (
    <div
      className={`space-y-2.5 flex flex-col ${
        centered ? 'items-center text-center max-w-2xl mx-auto' : 'items-start text-left'
      }`}
    >
      {badge && (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
          {badgeIcon && <span aria-hidden="true">{badgeIcon}</span>}
          <span>{badge}</span>
        </div>
      )}

      <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1A1A] tracking-tight leading-[1.15]">
        {title}
      </h2>

      {subtitle && (
        <p className="text-sm text-[#4A4742] max-w-xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
