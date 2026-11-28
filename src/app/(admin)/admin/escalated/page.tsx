'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, UserCheck, Send, RefreshCw, CheckCircle2, X } from 'lucide-react';
import {
  type DeptAccount,
  type LocalComplaint,
} from '@/lib/local-store';
import {
  fetchAllComplaints,
  fetchDeptAccounts,
  insertOfficerWarning,
  reassignComplaintOfficerDb,
  subscribeToTable,
  updateComplaintStatusDb,
} from '@/lib/supabase/db';

export default function EscalatedCasesPage() {
  const [escalated, setEscalated] = useState<LocalComplaint[]>([]);
  const [officers, setOfficers] = useState<DeptAccount[]>([]);
  const [warningTarget, setWarningTarget] = useState<LocalComplaint | null>(null);
  const [warningMsg, setWarningMsg] = useState('');
  const [reassignTarget, setReassignTarget] = useState<LocalComplaint | null>(null);
  const [selectedOfficerEmail, setSelectedOfficerEmail] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async () => {
    const all = await fetchAllComplaints();
    setEscalated(all.filter((c) => c.status === 'escalated'));
    const depts = await fetchDeptAccounts();
    setOfficers(depts.filter((d) => d.status === 'approved'));
  };

  useEffect(() => {
    loadData();
    return subscribeToTable('complaints', loadData);
  }, []);

  const handleSendWarning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!warningTarget) return;

    await insertOfficerWarning({
      complaintId: warningTarget.id,
      complaintTitle: warningTarget.title,
      area: warningTarget.area,
      officerEmail: warningTarget.assignedOfficerEmail || 'unassigned',
      officerName: warningTarget.assignedOfficerName || 'Area Officer',
      departmentName: warningTarget.assignedDeptName || 'Electricity Department',
      message:
        warningMsg.trim() ||
        `SLA deadline breached for #${warningTarget.id} in ${warningTarget.area}. Immediate resolution required.`,
    });

    setToast(`Official warning sent to ${warningTarget.assignedOfficerName || warningTarget.area + ' officer'}.`);
    setWarningTarget(null);
    setWarningMsg('');
    setTimeout(() => setToast(null), 3500);
  };

  const handleReassign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignTarget) return;
    const officer = officers.find((o) => o.email === selectedOfficerEmail);
    if (!officer) return;
    await reassignComplaintOfficerDb(reassignTarget.id, officer);
    await loadData();
    setToast(`Reassigned #${reassignTarget.id} to ${officer.fullName} (${officer.departmentName}).`);
    setReassignTarget(null);
    setTimeout(() => setToast(null), 3500);
  };

  const handleOverrideResolve = async (c: LocalComplaint) => {
    await updateComplaintStatusDb(c.id, 'resolved', 'Resolved via PowerWatch HQ Admin override.', 'PowerWatch HQ Admin');
    await loadData();
    setToast(`#${c.id} marked resolved by HQ Admin.`);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#14171C] border border-[#242933] text-[#F3F4F6] px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#059669]" strokeWidth={1.75} />
          {toast}
        </div>
      )}

      <div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-[#DC2626]" strokeWidth={1.75} />
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">
            Escalated Cases — SLA Breached
          </h1>
        </div>
        <p className="text-sm text-[#8B949E] mt-1 font-mono tabular-nums">
          {escalated.length} unresolved complaint{escalated.length === 1 ? '' : 's'} past SLA deadline
        </p>
      </div>

      {escalated.length === 0 ? (
        <div className="bg-[#14171C] border border-[#242933] rounded-xl p-10 text-center text-sm text-[#8B949E]">
          No SLA-breached complaints right now. Any unresolved complaint that crosses its SLA deadline appears here automatically.
        </div>
      ) : (
        <div className="space-y-3">
          {escalated.map((c) => {
            const overdueHrs = Math.max(
              1,
              Math.round((Date.now() - new Date(c.slaDeadline).getTime()) / 3600000)
            );
            return (
              <div
                key={c.id}
                className="bg-[#14171C] border border-[#242933] border-l-[3px] border-l-[#DC2626] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#F59E0B]">#{c.id}</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#DC2626]/15 text-[#DC2626]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                      {c.severity}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#DC2626]">
                      Overdue {overdueHrs}h
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#F3F4F6]">{c.title}</h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8B949E]">
                    <span>Area: <strong className="text-[#F3F4F6]">{c.area}</strong> ({c.location})</span>
                    <span>Reporter: {c.reporterName}</span>
                    <span className="inline-flex items-center gap-1 text-[#F59E0B]">
                      <UserCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Responsible: {c.assignedOfficerName || 'Unassigned'} ({c.assignedDeptName || 'No Dept'})
                      {c.assignedOfficerEmail ? ` • ${c.assignedOfficerEmail}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setWarningTarget(c);
                      setWarningMsg(`SLA deadline breached for #${c.id} (${c.area}). Please resolve immediately.`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#0B0D10] text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Send Warning
                  </button>

                  {officers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setReassignTarget(c);
                        setSelectedOfficerEmail(officers[0].email);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B0D10] border border-[#242933] text-[#F3F4F6] hover:bg-[#1C2128] text-xs font-medium cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Reassign
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOverrideResolve(c)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B0D10] border border-[#242933] text-[#059669] hover:bg-[#1C2128] text-xs font-medium cursor-pointer"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Send Warning Modal */}
      {warningTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSendWarning}
            className="bg-[#14171C] border border-[#242933] rounded-xl p-6 max-w-md w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F3F4F6]">
                Send Official Warning — #{warningTarget.id}
              </h2>
              <button type="button" onClick={() => setWarningTarget(null)} className="text-[#8B949E] hover:text-[#F3F4F6]">
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <p className="text-xs text-[#8B949E]">
              To: <strong className="text-[#F3F4F6]">{warningTarget.assignedOfficerName || 'Area Officer'}</strong> ({warningTarget.assignedOfficerEmail || warningTarget.area})
            </p>
            <textarea
              rows={3}
              required
              value={warningMsg}
              onChange={(e) => setWarningMsg(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#0B0D10] border border-[#242933] rounded-lg text-sm text-[#F3F4F6] focus:outline-none focus:border-[#F59E0B]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setWarningTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#242933] text-xs text-[#8B949E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#F59E0B] text-[#0B0D10] text-xs font-semibold cursor-pointer"
              >
                Deliver Warning
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reassign Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleReassign}
            className="bg-[#14171C] border border-[#242933] rounded-xl p-6 max-w-md w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#F3F4F6]">
                Reassign #{reassignTarget.id}
              </h2>
              <button type="button" onClick={() => setReassignTarget(null)} className="text-[#8B949E]">
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <select
              value={selectedOfficerEmail}
              onChange={(e) => setSelectedOfficerEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#0B0D10] border border-[#242933] rounded-lg text-sm text-[#F3F4F6]"
            >
              {officers.map((o) => (
                <option key={o.email} value={o.email}>
                  {o.fullName} — {o.departmentName} ({o.area})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReassignTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#242933] text-xs text-[#8B949E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#F59E0B] text-[#0B0D10] text-xs font-semibold cursor-pointer"
              >
                Confirm Reassign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
