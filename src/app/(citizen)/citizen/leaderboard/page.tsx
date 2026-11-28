'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { type CitizenProfile } from '@/lib/local-store';
import { fetchAllCitizens } from '@/lib/supabase/db';

export default function LeaderboardPage() {
  const [citizens, setCitizens] = useState<CitizenProfile[]>([]);

  useEffect(() => {
    const load = async () => {
      const list = await fetchAllCitizens();
      setCitizens(list.sort((a, b) => b.points - a.points));
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Community Leaderboard</h1>
          <p className="text-sm text-[#525866] mt-1">Top verified reporters ranked by civic reward points</p>
        </div>
        <Trophy className="w-5 h-5 text-[#D97706]" strokeWidth={1.75} />
      </div>

      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        {citizens.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            No registered citizens yet. Sign in and report outages to appear on the leaderboard.
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-[#F8F9FA] text-left text-xs font-medium text-[#525866] uppercase">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Citizen</th>
                <th className="px-5 py-3">Area</th>
                <th className="px-5 py-3 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E5E9]">
              {citizens.map((c, idx) => (
                <tr key={c.email} className="hover:bg-[#F8F9FA]">
                  <td className="px-5 py-3.5 font-mono tabular-nums text-sm font-bold text-[#111827]">
                    #{idx + 1}
                  </td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-[#111827]">{c.name}</td>
                  <td className="px-5 py-3.5 text-xs text-[#525866]">{c.area} — {c.location}</td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-sm font-bold text-[#D97706]">
                    {c.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
