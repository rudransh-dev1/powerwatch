'use client';

import { useEffect, useState } from 'react';
import { type LocalComplaint } from '@/lib/local-store';
import { fetchAllComplaints } from '@/lib/supabase/db';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      setComplaints(await fetchAllComplaints());
    };
    load();
  }, []);

  const filtered = filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">All Complaints</h1>
          <p className="text-sm text-[#8B949E] font-mono tabular-nums">{complaints.length} total</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3.5 py-2 bg-[#14171C] border border-[#242933] rounded-lg text-xs text-[#F3F4F6]"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="escalated">Escalated</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8B949E]">No complaints found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#242933] text-left text-xs font-medium text-[#8B949E] uppercase">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Responsible Officer</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242933]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#0B0D10]/50">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#F59E0B]">#{c.id}</td>
                    <td className="px-5 py-3.5 text-sm text-[#F3F4F6]">{c.title}</td>
                    <td className="px-5 py-3.5 text-xs text-[#8B949E]">{c.area} — {c.location}</td>
                    <td className="px-5 py-3.5 text-xs text-[#F3F4F6]">
                      {c.assignedOfficerName || 'Unassigned'} ({c.assignedDeptName || 'Dept'})
                    </td>
                    <td className="px-5 py-3.5 text-xs capitalize text-[#8B949E]">{c.status.replace('_', ' ')}</td>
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
