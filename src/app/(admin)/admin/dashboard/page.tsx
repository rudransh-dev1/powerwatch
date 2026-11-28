'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  AlertTriangle,
  Building2,
  Users,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { type LocalComplaint } from '@/lib/local-store';
import {
  fetchAllCitizens,
  fetchAllComplaints,
  fetchDeptAccounts,
  subscribeToTable,
} from '@/lib/supabase/db';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [pendingDepts, setPendingDepts] = useState(0);
  const [approvedDepts, setApprovedDepts] = useState(0);
  const [citizensCount, setCitizensCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      setComplaints(await fetchAllComplaints());
      const depts = await fetchDeptAccounts();
      setPendingDepts(depts.filter((d) => d.status === 'pending').length);
      setApprovedDepts(depts.filter((d) => d.status === 'approved').length);
      setCitizensCount((await fetchAllCitizens()).length);
    };
    load();

    const unsub1 = subscribeToTable('complaints', load);
    const unsub2 = subscribeToTable('department_accounts', load);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const escalated = complaints.filter((c) => c.status === 'escalated');
  const resolved = complaints.filter((c) => c.status === 'resolved');

  const kpis = [
    { label: 'Total Complaints', value: complaints.length, icon: FileText },
    { label: 'Escalated (SLA Breached)', value: escalated.length, icon: AlertTriangle },
    { label: 'Verified Departments', value: approvedDepts, icon: Building2 },
    { label: 'Registered Citizens', value: citizensCount, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">HQ Overview</h1>
          <p className="text-sm text-[#8B949E]">Live system monitoring across all portals</p>
        </div>
        {pendingDepts > 0 && (
          <Link
            href="/admin/departments"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F59E0B] text-[#0B0D10] text-xs font-semibold"
          >
            {pendingDepts} Pending Dept Approval{pendingDepts > 1 ? 's' : ''}
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-[#14171C] border border-[#242933] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#8B949E]">{k.label}</span>
                <Icon className="w-4 h-4 text-[#8B949E]" strokeWidth={1.75} />
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums tracking-tight text-[#F3F4F6]">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Escalated Cases Preview */}
      <div className="bg-[#14171C] border border-[#242933] border-l-[3px] border-l-[#DC2626] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#242933] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#DC2626]" strokeWidth={1.75} />
            <h2 className="text-sm font-bold text-[#F3F4F6]">
              Escalated Cases ({escalated.length})
            </h2>
          </div>
          <Link href="/admin/escalated" className="text-xs font-semibold text-[#F59E0B] hover:underline">
            Manage Escalations
          </Link>
        </div>

        {escalated.length === 0 ? (
          <div className="p-6 text-sm text-[#8B949E]">
            No SLA-breached escalations right now. ({resolved.length} resolved total)
          </div>
        ) : (
          <div className="divide-y divide-[#242933]">
            {escalated.slice(0, 5).map((c) => (
              <div key={c.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-bold text-[#DC2626]">#{c.id}</p>
                  <p className="text-sm font-semibold text-[#F3F4F6] mt-0.5">{c.title}</p>
                  <p className="text-xs text-[#8B949E] mt-0.5">
                    Area: {c.area} • Officer: {c.assignedOfficerName || 'Unassigned'} ({c.assignedDeptName || 'Dept'})
                  </p>
                </div>
                <Link
                  href="/admin/escalated"
                  className="px-3 py-1.5 rounded-lg bg-[#F59E0B] text-[#0B0D10] text-xs font-semibold shrink-0"
                >
                  Send Warning
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#242933] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#F3F4F6]">Recent Complaints</h2>
          <Clock className="w-4 h-4 text-[#8B949E]" strokeWidth={1.75} />
        </div>
        {complaints.length === 0 ? (
          <div className="p-6 text-sm text-[#8B949E]">
            No complaints submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-[#242933]">
            {complaints.slice(0, 6).map((c) => (
              <div key={c.id} className="px-6 py-3.5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-[#F59E0B] mr-2">#{c.id}</span>
                  <span className="text-sm text-[#F3F4F6]">{c.title}</span>
                  <p className="text-xs text-[#8B949E] mt-0.5">
                    {c.area} • Officer: {c.assignedOfficerName || 'Unassigned'}
                  </p>
                </div>
                <span className="text-xs capitalize text-[#8B949E]">{c.status.replace('_', ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
