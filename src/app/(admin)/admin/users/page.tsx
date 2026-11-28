'use client';

import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { type CitizenProfile } from '@/lib/local-store';
import { fetchAllCitizens } from '@/lib/supabase/db';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<CitizenProfile[]>([]);

  useEffect(() => {
    const load = async () => {
      setUsers(await fetchAllCitizens());
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">Citizens / Users</h1>
          <p className="text-sm text-[#8B949E] font-mono tabular-nums">{users.length} registered</p>
        </div>
        <Users className="w-5 h-5 text-[#8B949E]" strokeWidth={1.75} />
      </div>

      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        {users.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8B949E]">
            No citizens registered yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#242933] text-left text-xs font-medium text-[#8B949E] uppercase">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242933]">
                {users.map((u) => (
                  <tr key={u.email} className="hover:bg-[#0B0D10]/50">
                    <td className="px-5 py-3.5 text-sm font-medium text-[#F3F4F6]">{u.name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#8B949E]">{u.email}</td>
                    <td className="px-5 py-3.5 text-xs text-[#F3F4F6]">{u.area} — {u.location}</td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums text-sm font-bold text-[#F59E0B]">{u.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
