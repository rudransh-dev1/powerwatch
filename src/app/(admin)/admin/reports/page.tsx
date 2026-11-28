'use client';

import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { type LocalComplaint, type WarningNotice } from '@/lib/local-store';
import { fetchAllComplaints, fetchAllWarnings } from '@/lib/supabase/db';

export default function AdminReportsPage() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [warnings, setWarnings] = useState<WarningNotice[]>([]);

  useEffect(() => {
    const load = async () => {
      setComplaints(await fetchAllComplaints());
      setWarnings(await fetchAllWarnings());
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">System Reports</h1>
          <p className="text-sm text-[#8B949E]">Real-time summary of complaints and HQ warnings</p>
        </div>
        <BarChart3 className="w-5 h-5 text-[#8B949E]" strokeWidth={1.75} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-[#14171C] border border-[#242933] rounded-xl p-5">
          <p className="text-xs text-[#8B949E]">Total Complaints</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#F3F4F6] mt-2">{complaints.length}</p>
        </div>
        <div className="bg-[#14171C] border border-[#242933] rounded-xl p-5">
          <p className="text-xs text-[#8B949E]">Resolved</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#059669] mt-2">
            {complaints.filter((c) => c.status === 'resolved').length}
          </p>
        </div>
        <div className="bg-[#14171C] border border-[#242933] rounded-xl p-5">
          <p className="text-xs text-[#8B949E]">HQ Warnings Sent</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-[#DC2626] mt-2">{warnings.length}</p>
        </div>
      </div>
    </div>
  );
}
