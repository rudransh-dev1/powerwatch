'use client';

import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { getCurrentDeptAccount, type LocalComplaint } from '@/lib/local-store';
import { fetchAllComplaints } from '@/lib/supabase/db';

export default function AnalyticsPage() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);

  useEffect(() => {
    const load = async () => {
      const dept = getCurrentDeptAccount();
      const all = await fetchAllComplaints();
      if (dept) {
        setComplaints(
          all.filter(
            (c) =>
              c.area?.toLowerCase() === dept.area?.toLowerCase() ||
              c.assignedOfficerEmail?.toLowerCase() === dept.email.toLowerCase()
          )
        );
      } else {
        setComplaints(all);
      }
    };
    load();
  }, []);

  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const escalated = complaints.filter((c) => c.status === 'escalated').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Department Analytics</h1>
          <p className="text-sm text-[#525866]">Live metrics from reported outages in your area</p>
        </div>
        <BarChart3 className="w-5 h-5 text-[#525866]" strokeWidth={1.75} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E5E9] p-5">
          <p className="text-xs font-medium text-[#525866]">Total Complaints</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#111827] mt-2">{total}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E2E5E9] p-5">
          <p className="text-xs font-medium text-[#525866]">Resolved</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-2">{resolved}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#E2E5E9] p-5">
          <p className="text-xs font-medium text-[#525866]">SLA Breached</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#DC2626] mt-2">{escalated}</p>
        </div>
      </div>
    </div>
  );
}
