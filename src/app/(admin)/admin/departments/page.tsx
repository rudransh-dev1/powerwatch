'use client';

import { useEffect, useState } from 'react';
import { Check, X, FileCheck2, Building2 } from 'lucide-react';
import { type DeptAccount } from '@/lib/local-store';
import {
  fetchDeptAccounts,
  subscribeToTable,
  updateDeptAccountStatus,
} from '@/lib/supabase/db';

export default function DepartmentsPage() {
  const [accounts, setAccounts] = useState<DeptAccount[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const load = async () => {
    setAccounts(await fetchDeptAccounts());
  };

  useEffect(() => {
    load();
    return subscribeToTable('department_accounts', load);
  }, []);

  const handleDecision = async (email: string, decision: 'approved' | 'rejected') => {
    await updateDeptAccountStatus(email, decision);
    await load();
  };

  const pending = accounts.filter((a) => a.status === 'pending');
  const approved = accounts.filter((a) => a.status === 'approved');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">Department Management</h1>
          <p className="text-sm text-[#8B949E]">Verify department ID certificates and manage area officers</p>
        </div>
        <Building2 className="w-5 h-5 text-[#8B949E]" strokeWidth={1.75} />
      </div>

      {/* Pending Approvals */}
      <div className="bg-[#14171C] border border-[#242933] border-l-[3px] border-l-[#F59E0B] rounded-xl p-5">
        <h2 className="text-sm font-bold text-[#F3F4F6] mb-3 font-mono tabular-nums">
          Pending Approvals ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="text-xs text-[#8B949E]">No pending department verification requests.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((p) => (
              <div key={p.email} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0B0D10] rounded-lg p-4 border border-[#242933]">
                <div className="flex items-center gap-3">
                  {p.certificatePreview ? (
                    <button
                      type="button"
                      onClick={() => setPreviewUrl(p.certificatePreview!)}
                      className="shrink-0 w-12 h-12 rounded-lg overflow-hidden border border-[#242933] hover:border-[#F59E0B] cursor-pointer"
                      title="Inspect ID / Certificate"
                    >
                      <img src={p.certificatePreview} alt={p.certificateName} className="w-full h-full object-cover" />
                    </button>
                  ) : (
                    <div className="shrink-0 w-12 h-12 rounded-lg bg-[#14171C] border border-[#242933] flex items-center justify-center">
                      <FileCheck2 className="w-4 h-4 text-[#8B949E]" strokeWidth={1.75} />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#F3F4F6]">
                      {p.fullName} — {p.departmentName}
                    </p>
                    <p className="text-xs text-[#8B949E]">
                      Area: <strong className="text-[#F3F4F6]">{p.area}</strong> ({p.zone}) • {p.email}
                    </p>
                    <p className="text-xs text-[#F59E0B] mt-0.5">{p.certificateName}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDecision(p.email, 'approved')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(p.email, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={2} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approved Departments */}
      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#242933]">
          <h2 className="text-sm font-bold text-[#F3F4F6]">Verified Area Officers ({approved.length})</h2>
        </div>
        {approved.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8B949E]">
            No verified department officers yet. Register an officer in GridResponse and approve them above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#242933] text-left text-xs font-medium text-[#8B949E] uppercase">
                  <th className="px-5 py-3">Officer &amp; Board</th>
                  <th className="px-5 py-3">Service Area</th>
                  <th className="px-5 py-3">Warnings</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242933]">
                {approved.map((d) => (
                  <tr key={d.email} className="hover:bg-[#0B0D10]/50">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-[#F3F4F6]">{d.fullName} ({d.departmentName})</p>
                      <p className="text-xs text-[#8B949E]">{d.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#F3F4F6]">{d.area} ({d.zone})</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-xs text-[#DC2626]">{d.warningsCount ?? 0}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#059669]/15 text-[#059669]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                        Verified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div className="bg-[#14171C] border border-[#242933] rounded-xl p-4 max-w-lg w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-[#F3F4F6] font-semibold text-sm">Department ID / Certificate</h3>
              <button type="button" onClick={() => setPreviewUrl(null)} className="text-[#8B949E] hover:text-[#F3F4F6]">
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <img src={previewUrl} alt="Certificate" className="w-full max-h-[70vh] object-contain rounded-lg bg-black" />
          </div>
        </div>
      )}
    </div>
  );
}
