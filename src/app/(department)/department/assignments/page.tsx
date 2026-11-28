'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SLATimer from '@/components/sla-timer';
import { getCurrentDeptAccount, type LocalComplaint } from '@/lib/local-store';
import { fetchAllComplaints } from '@/lib/supabase/db';

export default function AssignmentsPage() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);

  useEffect(() => {
    const load = async () => {
      const dept = getCurrentDeptAccount();
      const all = (await fetchAllComplaints()).filter((c) => c.status !== 'resolved');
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">My Assignments</h1>
        <p className="text-sm text-[#525866]">Active complaints assigned to your area</p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        {complaints.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            No active assignments right now.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F8F9FA] text-left text-xs font-medium text-[#525866] uppercase">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">SLA Timer</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FA]">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#D97706]">#{c.id}</td>
                    <td className="px-5 py-3.5 text-sm font-medium text-[#111827]">{c.title}</td>
                    <td className="px-5 py-3.5 text-xs text-[#525866]">{c.area} — {c.location}</td>
                    <td className="px-5 py-3.5">
                      <SLATimer deadline={c.slaDeadline} status={c.status} compact />
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/department/complaint/${c.id}`}
                        className="px-3 py-1.5 bg-[#111827] text-white text-xs font-semibold rounded-lg"
                      >
                        Manage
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
