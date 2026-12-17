import React, { useEffect, useState } from 'react';

interface FlashSaleCountdownProps {
  variant?: 'light' | 'dark';
}

export const FlashSaleCountdown: React.FC<FlashSaleCountdownProps> = React.memo(({ variant = 'light' }) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isDark = variant === 'dark';

  const boxClass = isDark
    ? 'bg-white/10 text-[#FAF8F5] border-white/15'
    : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/12';

  const labelClass = isDark ? 'text-[#FAF8F5]/70' : 'text-[#767168]';

  return (
    <div
      className={`inline-flex items-center gap-2.5 px-4 py-3 rounded-xl border ${
        isDark
          ? 'bg-[#1A1A1A] border-[#FAF8F5]/15 text-[#FAF8F5]'
          : 'bg-[#FAF8F5] border-[#1A1A1A]/12 text-[#1A1A1A]'
      } shrink-0`}
      aria-label="Flash sale remaining time"
    >
      <span className={`text-[11px] font-semibold mr-1 ${isDark ? 'text-[#E7C679]' : 'text-[#9E2A2B]'}`}>
        Ends in
      </span>

      {[
        { value: timeLeft.hours, label: 'Hrs' },
        { value: timeLeft.minutes, label: 'Min' },
        { value: timeLeft.seconds, label: 'Sec' },
      ].map((unit, idx) => (
        <React.Fragment key={unit.label}>
          {idx > 0 && (
            <span className={`text-base font-semibold mb-3.5 ${labelClass}`} aria-hidden="true">
              :
            </span>
          )}
          <div className="flex flex-col items-center">
            <div
              className={`w-11 h-11 rounded-lg border font-semibold text-lg tabular-nums flex items-center justify-center ${boxClass}`}
            >
              {String(unit.value).padStart(2, '0')}
            </div>
            <span className={`text-[10px] font-medium mt-1 ${labelClass}`}>{unit.label}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
});

FlashSaleCountdown.displayName = 'FlashSaleCountdown';
