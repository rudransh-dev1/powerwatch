'use client';

import { useState } from 'react';
import { Settings, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { clearAllAppData } from '@/lib/local-store';
import { clearAllSupabaseData } from '@/lib/supabase/db';

export default function AdminSettingsPage() {
  const [clickCount, setClickCount] = useState(0);
  const [formatted, setFormatted] = useState(false);

  const handleFormatClick = async () => {
    setFormatted(false);
    const next = clickCount + 1;
    if (next < 3) {
      setClickCount(next);
      return;
    }
    await clearAllSupabaseData();
    clearAllAppData();
    setClickCount(0);
    setFormatted(true);
  };

  const buttonLabel =
    clickCount === 0
      ? 'Format / Clear All Data'
      : clickCount === 1
      ? 'Confirm Reset (1/3) — Click 2 more times'
      : 'Final Warning (2/3) — Click 1 more time to wipe all data';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">SLA &amp; System Settings</h1>
          <p className="text-sm text-[#8B949E]">Active SLA enforcement rules and system reset</p>
        </div>
        <Settings className="w-5 h-5 text-[#8B949E]" strokeWidth={1.75} />
      </div>

      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#242933] text-xs font-medium text-[#8B949E] uppercase">
              <th className="px-5 py-3">Location Type</th>
              <th className="px-5 py-3">Severity</th>
              <th className="px-5 py-3">SLA Window</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#242933] text-sm">
            <tr><td className="px-5 py-3 text-[#F3F4F6]">City</td><td className="px-5 py-3 text-[#DC2626]">Critical</td><td className="px-5 py-3 font-mono tabular-nums text-[#F3F4F6]">6 hours</td></tr>
            <tr><td className="px-5 py-3 text-[#F3F4F6]">City</td><td className="px-5 py-3 text-[#F59E0B]">Moderate</td><td className="px-5 py-3 font-mono tabular-nums text-[#F3F4F6]">12 hours</td></tr>
            <tr><td className="px-5 py-3 text-[#F3F4F6]">Village</td><td className="px-5 py-3 text-[#DC2626]">Critical</td><td className="px-5 py-3 font-mono tabular-nums text-[#F3F4F6]">12 hours</td></tr>
            <tr><td className="px-5 py-3 text-[#F3F4F6]">Village</td><td className="px-5 py-3 text-[#F59E0B]">Moderate</td><td className="px-5 py-3 font-mono tabular-nums text-[#F3F4F6]">24 hours</td></tr>
            <tr><td className="px-5 py-3 text-[#F3F4F6]">Any</td><td className="px-5 py-3 text-[#059669]">Minor</td><td className="px-5 py-3 font-mono tabular-nums text-[#F3F4F6]">48 hours</td></tr>
          </tbody>
        </table>
      </div>

      {/* 3-Click Format / Reset Danger Zone */}
      <div className="bg-[#14171C] border border-[#242933] border-l-[3px] border-l-[#DC2626] rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <h2 className="text-sm font-bold text-[#F3F4F6]">System Format — Clear All Data</h2>
            <p className="text-xs text-[#8B949E] mt-1">
              Wipes all registered citizen accounts, department accounts, complaints, warnings, and reward transactions from local storage. Requires 3 clicks to prevent accidental reset.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleFormatClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            {buttonLabel}
          </button>

          {clickCount > 0 && (
            <button
              type="button"
              onClick={() => setClickCount(0)}
              className="px-3 py-2 rounded-lg border border-[#242933] text-xs text-[#8B949E] hover:text-[#F3F4F6] cursor-pointer"
            >
              Cancel
            </button>
          )}

          {formatted && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669]">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              All data cleared cleanly.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
