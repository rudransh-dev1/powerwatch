'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Send, CheckCircle2, AlertTriangle, ThumbsUp, Upload } from 'lucide-react';
import SLATimer from '@/components/sla-timer';
import StatusTimeline from '@/components/status-timeline';
import {
  getCurrentDeptAccount,
  type LocalComplaint,
} from '@/lib/local-store';
import {
  fetchComplaintById,
  updateComplaintStatusDb,
} from '@/lib/supabase/db';

export default function ComplaintDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const complaintId = params?.id || '';

  const [complaint, setComplaint] = useState<LocalComplaint | null>(null);
  const [status, setStatus] = useState<LocalComplaint['status']>('pending');
  const [note, setNote] = useState('');
  const [resolutionPhoto, setResolutionPhoto] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setResolutionPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const load = async () => {
      const found = await fetchComplaintById(complaintId);
      if (found) {
        setComplaint(found);
        setStatus(found.status);
      }
    };
    if (complaintId) load();
  }, [complaintId]);

  const handleUpdate = async () => {
    if (!complaint) return;
    const dept = getCurrentDeptAccount();
    const actor = dept ? `${dept.fullName} (${dept.departmentName})` : 'Department Officer';
    setSending(true);
    const updated = await updateComplaintStatusDb(
      complaint.id,
      status,
      note,
      actor,
      resolutionPhoto
    );
    if (updated) setComplaint(updated);
    setSending(false);
    setSent(true);
    setNote('');

    if (status === 'resolved') {
      setTimeout(() => router.push('/department/dashboard'), 1200);
    } else {
      setTimeout(() => setSent(false), 3000);
    }
  };

  if (!complaint) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-3 bg-white rounded-xl border border-[#E2E5E9] p-8">
        <p className="text-sm text-[#525866]">Complaint #{complaintId} not found.</p>
        <Link href="/department/dashboard" className="text-xs font-semibold text-[#D97706] hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const timelineUpdates = (complaint.timeline ?? [
    {
      id: 'init',
      old_status: '',
      new_status: complaint.status,
      message: 'Complaint registered by citizen.',
      updated_by: 'sys',
      updated_by_name: 'System',
      created_at: complaint.createdAt,
    },
  ]).map((u) => ({ ...u, complaint_id: complaint.id }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link href="/department/dashboard" className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#111827]">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            Back to Dashboard
          </Link>
          <p className="text-xs text-[#D97706] font-mono font-bold mt-1">#{complaint.id}</p>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">{complaint.title}</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize bg-white border border-[#E2E5E9] text-[#111827] w-fit">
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
              <div><span className="text-[#525866]">Area:</span> <span className="font-semibold text-[#111827] ml-1">{complaint.area} ({complaint.locationType})</span></div>
              <div className="col-span-2"><span className="text-[#525866]">Address:</span> <span className="font-semibold text-[#111827] ml-1">{complaint.location}</span></div>
              <div className="col-span-2 flex items-center gap-1.5">
                <ThumbsUp className="w-3.5 h-3.5 text-[#525866]" strokeWidth={1.75} />
                <span className="font-mono tabular-nums font-semibold text-[#111827]">{complaint.affectedCount} citizens affected</span>
              </div>
              {complaint.photoUrl && (
                <div className="col-span-2 pt-2">
                  <p className="text-[#525866] mb-1.5">Citizen Outage Photo:</p>
                  <img src={complaint.photoUrl} alt="Outage proof" className="max-h-48 rounded-lg border border-[#E2E5E9]" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-3">Reporter</h2>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#111827] rounded-full flex items-center justify-center text-white text-xs font-bold">
                {complaint.reporterName[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">{complaint.reporterName}</p>
                <p className="text-xs text-[#525866]">{complaint.reporterEmail}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-4">Update Status &amp; Notify Citizen</h2>
            {sent && (
              <div className="mb-4 p-3 bg-[#059669]/10 border border-[#059669]/20 text-[#059669] rounded-lg text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                {status === 'resolved'
                  ? 'Resolved. SLA timer stopped, moved to history, and citizen rewarded (+25 pts).'
                  : 'Status updated and citizen notified.'}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1.5">New Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LocalComplaint['status'])}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
                >
                  <option value="pending">Pending</option>
                  <option value="acknowledged">Acknowledged</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1.5">Message to Citizen</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Field team dispatched / Power restored..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706] min-h-[80px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1.5">
                  Resolution / Work Proof Photo (Optional)
                </label>
                <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F9FA] text-xs text-[#525866] cursor-pointer hover:bg-gray-100">
                  <Upload className="w-4 h-4" strokeWidth={1.75} />
                  <span>{resolutionPhoto ? 'Photo attached (click to change)' : 'Upload repair / completion photo'}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {resolutionPhoto && (
                  <img src={resolutionPhoto} alt="Resolution proof" className="mt-2.5 max-h-40 rounded-lg border border-[#E2E5E9]" />
                )}
              </div>
              <button
                onClick={handleUpdate}
                disabled={sending}
                className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
                {sending ? 'Updating...' : 'Send Update & Notify Citizen'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
            <h2 className="text-sm font-bold text-[#111827] mb-4">Timeline</h2>
            <StatusTimeline updates={timelineUpdates} />
          </div>
        </div>

        <div className="space-y-4">
          <SLATimer deadline={complaint.slaDeadline} status={complaint.status} />
          {complaint.status !== 'resolved' && (
            <div className="bg-white border border-[#E2E5E9] border-l-[3px] border-l-[#D97706] rounded-xl p-4 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.75} />
              <p className="text-xs text-[#525866]">
                If unresolved past the SLA deadline, this case auto-escalates to PowerWatch HQ Admin.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
