import React from 'react';
import { Check, X } from 'lucide-react';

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
  let color = 'bg-[#B91C1C]';

  if (score <= 2) {
    label = 'Weak';
    color = 'bg-[#B91C1C]';
  } else if (score === 3) {
    label = 'Fair';
    color = 'bg-[#B58938]';
  } else if (score === 4) {
    label = 'Good';
    color = 'bg-[#1A1A1A]';
  } else {
    label = 'Strong';
    color = 'bg-[#1F6F50]';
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
    <div className="space-y-2.5 p-3 rounded-xl bg-[#F3EFE8] border border-[#1A1A1A]/10 text-xs mt-2">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#4A4742]">Password strength</span>
          <span
            className={`font-semibold tabular-nums ${
              rules.label === 'Strong'
                ? 'text-[#1F6F50]'
                : rules.label === 'Good'
                ? 'text-[#1A1A1A]'
                : rules.label === 'Fair'
                ? 'text-[#9A5B13]'
                : 'text-[#B91C1C]'
            }`}
          >
            {rules.label} ({rules.score}/5)
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 h-1.5 w-full">
          {[1, 2, 3, 4, 5].map((seg) => (
            <div
              key={seg}
              className={`h-full rounded-full transition-colors duration-200 ${
                seg <= rules.score ? rules.color : 'bg-[#1A1A1A]/10'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-1.5 border-t border-[#1A1A1A]/10">
        <div className={`flex items-center gap-1.5 font-medium ${rules.hasMinLength ? 'text-[#1F6F50]' : 'text-[#767168]'}`}>
          {rules.hasMinLength ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
          <span>8+ characters</span>
        </div>

        <div className={`flex items-center gap-1.5 font-medium ${rules.hasUpper ? 'text-[#1F6F50]' : 'text-[#767168]'}`}>
          {rules.hasUpper ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
          <span>Uppercase (A-Z)</span>
        </div>

        <div className={`flex items-center gap-1.5 font-medium ${rules.hasNumber ? 'text-[#1F6F50]' : 'text-[#767168]'}`}>
          {rules.hasNumber ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
          <span>Number (0-9)</span>
        </div>

        <div className={`flex items-center gap-1.5 font-medium ${rules.hasSpecial ? 'text-[#1F6F50]' : 'text-[#767168]'}`}>
          {rules.hasSpecial ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
          <span>Symbol (!@#$)</span>
        </div>
      </div>
    </div>
  );
};
