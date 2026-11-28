import React from 'react';
import type { StatusUpdate } from '@/types';
import { Clock, Eye, Wrench, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';

interface StatusTimelineProps {
  updates: StatusUpdate[];
}

const statusConfig: Record<string, { dot: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  submitted: { dot: 'bg-[#111827]', icon: FileText },
  pending: { dot: 'bg-[#D97706]', icon: Clock },
  acknowledged: { dot: 'bg-[#D97706]', icon: Eye },
  in_progress: { dot: 'bg-[#D97706]', icon: Wrench },
  resolved: { dot: 'bg-[#059669]', icon: CheckCircle2 },
  escalated: { dot: 'bg-[#DC2626]', icon: AlertTriangle },
};

export default function StatusTimeline({ updates }: StatusTimelineProps) {
  return (
    <div className="space-y-0">
      {updates.map((update, index) => {
        const config = statusConfig[update.new_status] || { dot: 'bg-[#525866]', icon: Clock };
        const Icon = config.icon;
        const isLast = index === updates.length - 1;

        return (
          <div key={update.id} className="flex gap-3.5">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full ${config.dot} flex items-center justify-center text-white`}>
                <Icon className="w-4 h-4" strokeWidth={1.75} />
              </div>
              {!isLast && <div className="w-px h-full min-h-[32px] bg-[#E2E5E9]" />}
            </div>

            <div className="pb-5">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-semibold text-[#111827] capitalize">
                  {update.new_status.replace('_', ' ')}
                </span>
                <span className="text-xs text-[#525866] font-mono tabular-nums">
                  {new Date(update.created_at).toLocaleString('en-IN')}
                </span>
              </div>
              {update.message && (
                <p className="text-xs text-[#525866] mt-0.5">{update.message}</p>
              )}
              {update.updated_by_name && (
                <p className="text-[11px] text-[#525866] mt-0.5">By {update.updated_by_name}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
