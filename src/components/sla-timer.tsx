'use client';
import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SLATimerProps {
  deadline: string;
  compact?: boolean;
  status?: string;
}

export default function SLATimer({ deadline, compact = false, status }: SLATimerProps) {
  const isResolved = status === 'resolved';
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOverdue: false,
    percentage: 0,
  });

  useEffect(() => {
    if (isResolved) return;

    const calc = () => {
      const now = new Date().getTime();
      const end = new Date(deadline).getTime();
      const diff = end - now;
      const isOverdue = diff <= 0;
      const absDiff = Math.abs(diff);
      const hours = Math.floor(absDiff / (1000 * 60 * 60));
      const minutes = Math.floor((absDiff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((absDiff % (1000 * 60)) / 1000);

      const totalSLA = 24 * 60 * 60 * 1000;
      const used = totalSLA - diff;
      const percentage = Math.min(Math.max((used / totalSLA) * 100, 0), 150);

      setTimeLeft({ hours, minutes, seconds, isOverdue, percentage });
    };

    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, [deadline, isResolved]);

  if (isResolved) {
    if (compact) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#059669]/10 text-[#059669] border border-[#059669]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
          Resolved
        </span>
      );
    }
    return (
      <div className="rounded-xl border border-[#E2E5E9] bg-white p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#059669] uppercase tracking-wider mb-1">
          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
          SLA Completed
        </div>
        <div className="text-lg font-bold text-[#111827] tracking-tight">Timer Stopped</div>
        <p className="text-xs text-[#525866] mt-1">Moved to resolved history.</p>
      </div>
    );
  }

  const timeString = `${String(timeLeft.hours).padStart(2, '0')}:${String(timeLeft.minutes).padStart(2, '0')}:${String(timeLeft.seconds).padStart(2, '0')}`;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium tabular-nums border ${
          timeLeft.isOverdue
            ? 'text-[#DC2626] bg-[#DC2626]/10 border-[#DC2626]/20'
            : 'text-[#D97706] bg-[#D97706]/10 border-[#D97706]/20'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            timeLeft.isOverdue ? 'bg-[#DC2626]' : 'bg-[#D97706]'
          }`}
        />
        {timeLeft.isOverdue ? `-${timeString}` : timeString}
      </span>
    );
  }

  return (
    <div className="rounded-xl border border-[#E2E5E9] bg-white p-4">
      <div className="flex items-center justify-between mb-2">
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
            timeLeft.isOverdue ? 'text-[#DC2626]' : 'text-[#525866]'
          }`}
        >
          {timeLeft.isOverdue ? (
            <>
              <AlertTriangle className="w-4 h-4 text-[#DC2626]" strokeWidth={1.75} />
              SLA Breached
            </>
          ) : (
            <>
              <Clock className="w-4 h-4 text-[#525866]" strokeWidth={1.75} />
              Time Remaining
            </>
          )}
        </span>
      </div>
      <div
        className={`text-2xl font-mono font-bold tracking-tight tabular-nums ${
          timeLeft.isOverdue ? 'text-[#DC2626]' : 'text-[#111827]'
        }`}
      >
        {timeLeft.isOverdue && '-'}
        {timeString}
      </div>
      <div className="mt-3 h-1.5 bg-[#F8F9FA] rounded-full overflow-hidden border border-[#E2E5E9]">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            timeLeft.isOverdue ? 'bg-[#DC2626]' : 'bg-[#D97706]'
          }`}
          style={{ width: `${Math.min(timeLeft.percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}
