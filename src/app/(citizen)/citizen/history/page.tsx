'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentCitizenProfile, type LocalComplaint } from '@/lib/local-store';
import { fetchAllComplaints } from '@/lib/supabase/db';

function StatusPill({ status }: { status: string }) {
  const cfg: Record<string, { text: string; dot: string; bg: string }> = {
    resolved: { text: 'text-[#059669]', dot: 'bg-[#059669]', bg: 'bg-[#059669]/10' },
    escalated: { text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', bg: 'bg-[#DC2626]/10' },
    pending: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    acknowledged: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    in_progress: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
  };
  const c = cfg[status] || cfg.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status.replace('_', ' ')}
    </span>
  );
}

export default function HistoryPage() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');

  useEffect(() => {
    const load = async () => {
      const profile = getCurrentCitizenProfile();
      const all = await fetchAllComplaints();
      if (profile) {
        const mine = all.filter(
          (c) =>
            c.reporterEmail.toLowerCase() === profile.email.toLowerCase() ||
            profile.likedComplaintIds.includes(c.id)
        );
        setComplaints(mine);
      } else {
        setComplaints([]);
      }
    };
    load();
  }, []);

  const filtered = complaints.filter((c) => {
    if (filter === 'active') return c.status !== 'resolved';
    if (filter === 'resolved') return c.status === 'resolved';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Complaint History</h1>
          <p className="text-sm text-[#525866]">Your submitted and confirmed area complaints</p>
        </div>
        <div className="flex gap-1.5">
          {(['all', 'active', 'resolved'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                filter === f
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white border-[#E2E5E9] text-[#525866] hover:text-[#111827]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            No complaints found in this view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F8F9FA] text-left text-xs font-medium text-[#525866] uppercase">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FA]">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#D97706]">#{c.id}</td>
                    <td className="px-5 py-3.5 text-sm text-[#111827] max-w-[200px] truncate">{c.title}</td>
                    <td className="px-5 py-3.5 text-xs text-[#525866]">{c.area} — {c.location}</td>
                    <td className="px-5 py-3.5"><StatusPill status={c.status} /></td>
                    <td className="px-5 py-3.5 text-xs text-[#525866] font-mono tabular-nums">
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/citizen/track/${c.id}`} className="text-xs text-[#D97706] hover:underline font-semibold">
                        Track
                      </Link>
                    </td>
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
