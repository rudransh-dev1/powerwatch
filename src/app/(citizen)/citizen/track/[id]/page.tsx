'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, UserCheck, ThumbsUp } from 'lucide-react';
import SLATimer from '@/components/sla-timer';
import StatusTimeline from '@/components/status-timeline';
import { type LocalComplaint } from '@/lib/local-store';
import { fetchComplaintById, subscribeToTable } from '@/lib/supabase/db';

export default function TrackComplaintPage() {
  const params = useParams<{ id: string }>();
  const complaintId = params?.id || '';
  const [complaint, setComplaint] = useState<LocalComplaint | null>(null);

  useEffect(() => {
    if (!complaintId) return;
    const load = async () => {
      setComplaint(await fetchComplaintById(complaintId));
    };
    load();
    return subscribeToTable('complaints', load);
  }, [complaintId]);

  if (!complaint) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-3 bg-white rounded-xl border border-[#E2E5E9] p-8">
        <p className="text-sm text-[#525866]">Complaint #{complaintId} not found.</p>
        <Link href="/citizen/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const updates = (complaint.timeline ?? [
    {
      id: '1',
      old_status: '',
      new_status: complaint.status,
      message: 'Complaint registered successfully.',
      updated_by: 'sys',
      updated_by_name: 'System',
      created_at: complaint.createdAt,
    },
  ]).map((u) => ({ ...u, complaint_id: complaint.id }));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link href="/citizen/dashboard" className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#111827] mb-1">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            Dashboard
          </Link>
          <p className="text-xs text-[#D97706] font-mono font-bold">#{complaint.id}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">{complaint.title}</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize bg-[#F8F9FA] border border-[#E2E5E9] text-[#111827] w-fit">
          <span className={`w-1.5 h-1.5 rounded-full ${
            complaint.status === 'resolved' ? 'bg-[#059669]' : complaint.status === 'escalated' ? 'bg-[#DC2626]' : 'bg-[#D97706]'
          }`} />
          {complaint.status.replace('_', ' ')}
        </span>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-2">Complaint Details</h2>
            <p className="text-[#525866] text-sm mb-4">{complaint.description}</p>
            <div className="grid grid-cols-2 gap-3 text-xs border-t border-[#E2E5E9] pt-4">
              <div><span className="text-[#525866]">Category:</span> <span className="font-semibold text-[#111827] ml-1">{complaint.category}</span></div>
              <div><span className="text-[#525866]">Severity:</span> <span className="font-semibold text-[#111827] capitalize ml-1">{complaint.severity}</span></div>
              <div><span className="text-[#525866]">Area:</span> <span className="font-semibold text-[#111827] ml-1">{complaint.area} ({complaint.locationType})</span></div>
              <div className="flex items-center gap-1">
                <ThumbsUp className="w-3.5 h-3.5 text-[#525866]" strokeWidth={1.75} />
                <span className="font-mono tabular-nums font-semibold text-[#111827]">{complaint.affectedCount} affected</span>
              </div>
              <div className="col-span-2"><span className="text-[#525866]">Address:</span> <span className="font-semibold text-[#111827] ml-1">{complaint.location}</span></div>
              <div className="col-span-2 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.75} />
                <span className="text-[#525866]">Responsible Officer:</span>
                <span className="font-semibold text-[#111827]">
                  {complaint.assignedOfficerName || 'Pending'} ({complaint.assignedDeptName || 'Department'})
                </span>
              </div>
              {complaint.photoUrl && (
                <div className="col-span-2 pt-2">
                  <p className="text-[#525866] mb-1.5">Reported Outage Photo:</p>
                  <img src={complaint.photoUrl} alt="Outage proof" className="max-h-44 rounded-lg border border-[#E2E5E9]" />
                </div>
              )}
              {complaint.resolutionPhotoUrl && (
                <div className="col-span-2 pt-2">
                  <p className="text-[#059669] font-medium mb-1.5">Department Resolution Proof Photo:</p>
                  <img src={complaint.resolutionPhotoUrl} alt="Resolution proof" className="max-h-44 rounded-lg border border-[#E2E5E9]" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-4">Status Timeline</h2>
            <StatusTimeline updates={updates} />
          </div>
        </div>

        <div className="space-y-4">
          <SLATimer deadline={complaint.slaDeadline} status={complaint.status} />
          <div className="bg-white rounded-xl border border-[#E2E5E9] p-5">
            <h3 className="text-xs font-medium text-[#525866] mb-1">Points Earned</h3>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#111827]">
              {complaint.status === 'resolved' ? '+25' : '0'}
            </div>
            <p className="text-xs text-[#525866] mt-1">
              {complaint.status === 'resolved' ? 'Resolution reward credited' : '+25 pts credited after resolution'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
