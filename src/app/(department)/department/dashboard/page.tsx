'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  Inbox,
  ShieldAlert,
  X,
} from 'lucide-react';
import SLATimer from '@/components/sla-timer';
import {
  getCurrentDeptAccount,
  type DeptAccount,
  type LocalComplaint,
  type WarningNotice,
} from '@/lib/local-store';
import {
  fetchAllComplaints,
  fetchWarningsForOfficer,
  markWarningReadDb,
  subscribeToTable,
} from '@/lib/supabase/db';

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

function SeverityPill({ severity }: { severity: string }) {
  const cfg: Record<string, { text: string; dot: string; bg: string }> = {
    critical: { text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', bg: 'bg-[#DC2626]/10' },
    moderate: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    minor: { text: 'text-[#059669]', dot: 'bg-[#059669]', bg: 'bg-[#059669]/10' },
  };
  const c = cfg[severity] || cfg.minor;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {severity}
    </span>
  );
}

export default function DeptDashboard() {
  const [dept, setDept] = useState<DeptAccount | null>(null);
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [warnings, setWarnings] = useState<WarningNotice[]>([]);
  const [tab, setTab] = useState<'active' | 'history'>('active');

  useEffect(() => {
    const account = getCurrentDeptAccount();
    setDept(account);

    const load = async () => {
      const all = await fetchAllComplaints();
      if (account) {
        const areaFiltered = all.filter(
          (c) =>
            c.area?.toLowerCase() === account.area?.toLowerCase() ||
            c.assignedOfficerEmail?.toLowerCase() === account.email.toLowerCase()
        );
        setComplaints(areaFiltered);
        setWarnings(await fetchWarningsForOfficer(account.email, account.area));
      } else {
        setComplaints(all);
      }
    };
    load();

    const unsubComplaints = subscribeToTable('complaints', load);
    const unsubWarnings = subscribeToTable('officer_warnings', load);
    return () => {
      unsubComplaints();
      unsubWarnings();
    };
  }, []);

  const handleDismissWarning = async (id: string) => {
    await markWarningReadDb(id);
    setWarnings((prev) => prev.map((w) => (w.id === id ? { ...w, read: true } : w)));
  };

  const unreadWarnings = warnings.filter((w) => !w.read);
  const activeComplaints = complaints.filter((c) => c.status !== 'resolved');
  const resolvedComplaints = complaints.filter((c) => c.status === 'resolved');
  const displayed = tab === 'active' ? activeComplaints : resolvedComplaints;

  const stats = [
    { label: 'Pending', value: complaints.filter((c) => c.status === 'pending').length, icon: Inbox },
    { label: 'In Progress', value: complaints.filter((c) => c.status === 'in_progress' || c.status === 'acknowledged').length, icon: Clock },
    { label: 'Escalated', value: complaints.filter((c) => c.status === 'escalated').length, icon: AlertTriangle },
    { label: 'Resolved History', value: resolvedComplaints.length, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Department Operations {dept ? `— ${dept.area}` : ''}
        </h1>
        <p className="text-sm text-[#525866] mt-0.5">
          {dept
            ? `Officer in charge: ${dept.fullName} (${dept.departmentName})`
            : 'Manage incoming area complaints and meet SLA deadlines'}
        </p>
      </div>

      {/* Admin Warnings Banner */}
      {unreadWarnings.length > 0 && (
        <div className="space-y-2.5">
          {unreadWarnings.map((w) => (
            <div
              key={w.id}
              className="bg-white border border-[#E2E5E9] border-l-[3px] border-l-[#DC2626] rounded-xl p-4 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#DC2626] uppercase tracking-wider">
                      Official Warning from PowerWatch HQ
                    </span>
                    <span className="font-mono text-xs text-[#525866]">#{w.complaintId}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#111827] mt-1">{w.message}</p>
                  <p className="text-xs text-[#525866] mt-1">
                    Case: {w.complaintTitle} • Sent {new Date(w.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDismissWarning(w.id)}
                className="p-1.5 rounded-lg text-[#525866] hover:text-[#111827] cursor-pointer"
                title="Acknowledge warning"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white rounded-xl border border-[#E2E5E9] p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#525866]">{s.label}</span>
                <Icon className="w-4 h-4 text-[#525866]" strokeWidth={1.75} />
              </div>
              <p className="text-2xl font-bold font-mono tabular-nums tracking-tight text-[#111827]">
                {s.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5E9] flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border font-mono tabular-nums ${
                tab === 'active'
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white border-[#E2E5E9] text-[#525866] hover:text-[#111827]'
              }`}
            >
              Active Queue ({activeComplaints.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border font-mono tabular-nums ${
                tab === 'history'
                  ? 'bg-[#111827] text-white border-[#111827]'
                  : 'bg-white border-[#E2E5E9] text-[#525866] hover:text-[#111827]'
              }`}
            >
              Resolved History ({resolvedComplaints.length})
            </button>
          </div>
        </div>

        {displayed.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            {tab === 'active'
              ? `No active complaints in ${dept?.area || 'your area'} right now.`
              : 'No resolved complaints in history yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#F8F9FA] text-left text-xs font-medium text-[#525866] uppercase">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Area / Address</th>
                  <th className="px-5 py-3">Severity</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">SLA Timer</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E5E9]">
                {displayed.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F8F9FA]">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#D97706]">#{c.id}</td>
                    <td className="px-5 py-3.5 text-sm font-medium text-[#111827] max-w-[200px] truncate">{c.title}</td>
                    <td className="px-5 py-3.5 text-xs text-[#525866]">{c.area} — {c.location}</td>
                    <td className="px-5 py-3.5"><SeverityPill severity={c.severity} /></td>
                    <td className="px-5 py-3.5"><StatusPill status={c.status} /></td>
                    <td className="px-5 py-3.5">
                      <SLATimer deadline={c.slaDeadline} status={c.status} compact />
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/department/complaint/${c.id}`}
                        className="px-3 py-1.5 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-semibold rounded-lg"
                      >
                        {c.status === 'resolved' ? 'Details' : 'Manage'}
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
