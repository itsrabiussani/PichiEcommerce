import React from 'react';
import { Check, X, ShieldCheck, ShieldAlert, Sparkles } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password?: string;
}

export interface PasswordRules {
  hasMinLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
}

export const getPasswordStrength = (password: string = ''): PasswordRules => {
  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  let score = 0;
  if (hasMinLength) score += 1;
  if (hasUpper) score += 1;
  if (hasLower) score += 1;
  if (hasNumber) score += 1;
  if (hasSpecial) score += 1;

  let label: 'Weak' | 'Fair' | 'Good' | 'Strong' = 'Weak';
  let color = 'bg-rose-500';

  if (score <= 2) {
    label = 'Weak';
    color = 'bg-rose-500';
  } else if (score === 3) {
    label = 'Fair';
    color = 'bg-amber-500';
  } else if (score === 4) {
    label = 'Good';
    color = 'bg-cyan-500';
  } else {
    label = 'Strong';
    color = 'bg-emerald-500';
  }

  return {
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
    score,
    label,
    color,
  };
};

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password = '' }) => {
  if (!password) return null;

  const rules = getPasswordStrength(password);

  return (
    <div className="space-y-2.5 p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs mt-2 animate-in fade-in duration-200">
      
      {/* Visual Meter Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-slate-400">Password Security Strength:</span>
          <span className={`font-black uppercase tracking-wider ${
            rules.label === 'Strong' ? 'text-emerald-400' :
            rules.label === 'Good' ? 'text-cyan-400' :
            rules.label === 'Fair' ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {rules.label} ({rules.score}/5)
          </span>
        </div>

        {/* 5 Segment Meter */}
        <div className="grid grid-cols-5 gap-1.5 h-1.5 w-full">
          {[1, 2, 3, 4, 5].map((seg) => (
            <div
              key={seg}
              className={`h-full rounded-full transition-all duration-300 ${
                seg <= rules.score ? rules.color : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Rules Checklist */}
      <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1 border-t border-slate-800/80">
        <div className={`flex items-center gap-1 font-semibold ${rules.hasMinLength ? 'text-emerald-400' : 'text-slate-500'}`}>
          {rules.hasMinLength ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <X className="w-3 h-3 text-slate-600 shrink-0" />}
          <span>8+ Characters</span>
        </div>

        <div className={`flex items-center gap-1 font-semibold ${rules.hasUpper ? 'text-emerald-400' : 'text-slate-500'}`}>
          {rules.hasUpper ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <X className="w-3 h-3 text-slate-600 shrink-0" />}
          <span>Uppercase (A-Z)</span>
        </div>

        <div className={`flex items-center gap-1 font-semibold ${rules.hasNumber ? 'text-emerald-400' : 'text-slate-500'}`}>
          {rules.hasNumber ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <X className="w-3 h-3 text-slate-600 shrink-0" />}
          <span>Number (0-9)</span>
        </div>

        <div className={`flex items-center gap-1 font-semibold ${rules.hasSpecial ? 'text-emerald-400' : 'text-slate-500'}`}>
          {rules.hasSpecial ? <Check className="w-3 h-3 text-emerald-400 shrink-0" /> : <X className="w-3 h-3 text-slate-600 shrink-0" />}
          <span>Symbol (!@#$)</span>
        </div>
      </div>

    </div>
  );
};
