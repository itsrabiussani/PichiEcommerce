import React from 'react';
import { motion } from 'framer-motion';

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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6 }}
      className={`space-y-3 flex flex-col ${centered ? 'items-center text-center max-w-2xl mx-auto' : 'items-start text-left'}`}
    >
      {badge && (
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-purple-500/30 text-pink-400 text-xs font-black uppercase tracking-wider shadow-md">
          {badgeIcon}
          <span>{badge}</span>
        </div>
      )}

      <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
        {title}
      </h2>

      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
          {subtitle}
        </p>
      )}

      <div className="w-16 h-1 rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 mt-1" />
    </motion.div>
  );
};
