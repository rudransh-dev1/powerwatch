'use client';

import { createClient } from '@/lib/supabase/client';
import type {
  CitizenProfile,
  DeptAccount,
  LocalComplaint,
  RewardTransactionRecord,
  TimelineEntry,
  WarningNotice,
} from '@/lib/local-store';

// ------------------------------------------------------------------
// Helpers: Map DB snake_case <-> App camelCase
// ------------------------------------------------------------------

function mapCitizen(row: Record<string, unknown>): CitizenProfile {
  return {
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    area: String(row.area ?? ''),
    location: String(row.location ?? ''),
    locationType: (row.location_type as 'city' | 'village') ?? 'city',
    points: Number(row.points ?? 0),
    likedComplaintIds: (row.liked_complaint_ids as string[]) ?? [],
    joinedAt: String(row.created_at ?? new Date().toISOString()),
    status: (row.status as 'active' | 'flagged' | 'banned') ?? 'active',
  };
}

function mapDept(row: Record<string, unknown>): DeptAccount {
  return {
    id: String(row.id ?? ''),
    fullName: String(row.full_name ?? ''),
    departmentName: String(row.department_name ?? ''),
    area: String(row.area ?? ''),
    zone: String(row.zone ?? ''),
    email: String(row.email ?? ''),
    password: String(row.password_hash ?? ''),
    certificateName: String(row.certificate_name ?? ''),
    certificatePreview: row.certificate_url ? String(row.certificate_url) : undefined,
    status: (row.status as 'pending' | 'approved' | 'rejected') ?? 'pending',
    submittedAt: String(row.created_at ?? new Date().toISOString()),
    warningsCount: Number(row.warnings_count ?? 0),
  };
}

function mapComplaint(row: Record<string, unknown>): LocalComplaint {
  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    category: String(row.category ?? ''),
    severity: (row.severity as 'critical' | 'moderate' | 'minor') ?? 'moderate',
    status: (row.status as LocalComplaint['status']) ?? 'pending',
    locationType: (row.location_type as 'city' | 'village') ?? 'city',
    area: String(row.area ?? ''),
    location: String(row.location ?? ''),
    reporterName: String(row.reporter_name ?? ''),
    reporterEmail: String(row.reporter_email ?? ''),
    assignedDeptName: row.assigned_dept_name ? String(row.assigned_dept_name) : undefined,
    assignedOfficerName: row.assigned_officer_name ? String(row.assigned_officer_name) : undefined,
    assignedOfficerEmail: row.assigned_officer_email ? String(row.assigned_officer_email) : undefined,
    affectedCount: Number(row.affected_count ?? 1),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
    slaDeadline: String(row.sla_deadline ?? new Date().toISOString()),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    resolutionPhotoUrl: row.resolution_photo_url ? String(row.resolution_photo_url) : null,
    timeline: (row.timeline as TimelineEntry[]) ?? [],
  };
}

function mapWarning(row: Record<string, unknown>): WarningNotice {
  return {
    id: String(row.id ?? ''),
    complaintId: String(row.complaint_id ?? ''),
    complaintTitle: String(row.complaint_title ?? ''),
    area: String(row.area ?? ''),
    officerEmail: String(row.officer_email ?? ''),
    officerName: String(row.officer_name ?? ''),
    departmentName: String(row.department_name ?? ''),
    message: String(row.message ?? ''),
    sentBy: String(row.sent_by ?? 'PowerWatch HQ Admin (Rudransh)'),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    read: Boolean(row.read ?? false),
  };
}

function mapReward(row: Record<string, unknown>): RewardTransactionRecord {
  return {
    id: String(row.id ?? ''),
    userEmail: String(row.user_email ?? ''),
    userName: String(row.user_name ?? ''),
    action: String(row.action ?? ''),
    points: Number(row.points ?? 0),
    date: String(row.created_at ?? new Date().toISOString()),
  };
}

// ------------------------------------------------------------------
// Storage Upload
// ------------------------------------------------------------------

export async function uploadDataUrlToStorage(
  bucket: 'outage-photos' | 'dept-certificates',
  dataUrl: string,
  fileNamePrefix: string
): Promise<string> {
  try {
    const supabase = createClient();
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = blob.type.split('/')[1] || 'jpg';
    const path = `${fileNamePrefix}-${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from(bucket).upload(path, blob, {
      contentType: blob.type || 'image/jpeg',
      upsert: true,
    });
    if (error) return dataUrl;

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl || dataUrl;
  } catch {
    return dataUrl;
  }
}

// ------------------------------------------------------------------
// Citizens
// ------------------------------------------------------------------

export async function fetchCitizenByEmail(email: string): Promise<CitizenProfile | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('citizen_profiles')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  return data ? mapCitizen(data) : null;
}

export async function fetchAllCitizens(): Promise<CitizenProfile[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('citizen_profiles')
    .select('*')
    .order('points', { ascending: false });
  return (data ?? []).map(mapCitizen);
}

export async function upsertCitizenProfile(profile: CitizenProfile): Promise<void> {
  const supabase = createClient();
  await supabase.from('citizen_profiles').upsert(
    {
      name: profile.name,
      email: profile.email.trim().toLowerCase(),
      area: profile.area,
      location: profile.location,
      location_type: profile.locationType,
      points: profile.points,
      liked_complaint_ids: profile.likedComplaintIds,
      status: profile.status ?? 'active',
    },
    { onConflict: 'email' }
  );
}

// ------------------------------------------------------------------
// Departments
// ------------------------------------------------------------------

export async function fetchDeptAccounts(): Promise<DeptAccount[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('department_accounts')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []).map(mapDept);
}

export async function fetchDeptByEmail(email: string): Promise<DeptAccount | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('department_accounts')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  return data ? mapDept(data) : null;
}

export async function insertDeptAccount(dept: DeptAccount): Promise<void> {
  const supabase = createClient();
  let certUrl = dept.certificatePreview ?? null;
  if (certUrl && certUrl.startsWith('data:')) {
    certUrl = await uploadDataUrlToStorage('dept-certificates', certUrl, dept.id);
  }

  await supabase.from('department_accounts').upsert(
    {
      full_name: dept.fullName,
      department_name: dept.departmentName,
      area: dept.area,
      zone: dept.zone,
      email: dept.email.trim().toLowerCase(),
      password_hash: dept.password ?? '',
      certificate_name: dept.certificateName,
      certificate_url: certUrl,
      status: dept.status,
      warnings_count: dept.warningsCount ?? 0,
    },
    { onConflict: 'email' }
  );
}

export async function updateDeptAccountStatus(
  email: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const supabase = createClient();
  await supabase
    .from('department_accounts')
    .update({ status })
    .eq('email', email.trim().toLowerCase());
}

export async function findApprovedOfficerForArea(area: string): Promise<DeptAccount | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from('department_accounts')
    .select('*')
    .eq('status', 'approved')
    .ilike('area', area.trim())
    .limit(1)
    .maybeSingle();
  return data ? mapDept(data) : null;
}

// ------------------------------------------------------------------
// Complaints
// ------------------------------------------------------------------

export async function fetchAllComplaints(): Promise<LocalComplaint[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  const list = (data ?? []).map(mapComplaint);
  const now = Date.now();

  // Auto-escalate any unresolved complaint past its SLA deadline
  const toEscalate = list.filter(
    (c) => c.status !== 'resolved' && c.status !== 'escalated' && new Date(c.slaDeadline).getTime() <= now
  );
  if (toEscalate.length > 0) {
    await Promise.all(
      toEscalate.map((c) =>
        supabase.from('complaints').update({ status: 'escalated' }).eq('id', c.id)
      )
    );
    return list.map((c) =>
      toEscalate.some((e) => e.id === c.id) ? { ...c, status: 'escalated' } : c
    );
  }

  return list;
}

export async function fetchComplaintById(id: string): Promise<LocalComplaint | null> {
  const supabase = createClient();
  const cleanId = id.replace(/^#/, '');
  const { data } = await supabase
    .from('complaints')
    .select('*')
    .ilike('id', cleanId)
    .maybeSingle();
  return data ? mapComplaint(data) : null;
}

export async function insertComplaint(complaint: LocalComplaint): Promise<LocalComplaint> {
  const supabase = createClient();
  const officer = await findApprovedOfficerForArea(complaint.area);

  let photoUrl = complaint.photoUrl ?? null;
  if (photoUrl && photoUrl.startsWith('data:')) {
    photoUrl = await uploadDataUrlToStorage('outage-photos', photoUrl, complaint.id);
  }

  const initTimeline: TimelineEntry[] = [
    {
      id: 'init-' + complaint.id,
      old_status: '',
      new_status: 'pending',
      message: 'Complaint registered by citizen.',
      updated_by: 'sys',
      updated_by_name: 'System',
      created_at: complaint.createdAt,
    },
  ];

  const payload = {
    id: complaint.id,
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    severity: complaint.severity,
    status: complaint.status,
    location_type: complaint.locationType,
    area: complaint.area,
    location: complaint.location,
    reporter_name: complaint.reporterName,
    reporter_email: complaint.reporterEmail.toLowerCase(),
    assigned_dept_name: officer?.departmentName ?? 'Unassigned (Pending Area Officer)',
    assigned_officer_name: officer?.fullName ?? 'Unassigned',
    assigned_officer_email: officer?.email ?? '',
    affected_count: complaint.affectedCount,
    sla_deadline: complaint.slaDeadline,
    photo_url: photoUrl,
    timeline: initTimeline,
  };

  await supabase.from('complaints').insert(payload);
  return {
    ...complaint,
    photoUrl,
    assignedDeptName: payload.assigned_dept_name,
    assignedOfficerName: payload.assigned_officer_name,
    assignedOfficerEmail: payload.assigned_officer_email,
    timeline: initTimeline,
  };
}

export async function updateComplaintStatusDb(
  id: string,
  newStatus: LocalComplaint['status'],
  message: string,
  updatedByName = 'Department Officer',
  resolutionPhotoUrl?: string | null
): Promise<LocalComplaint | null> {
  const supabase = createClient();
  const existing = await fetchComplaintById(id);
  if (!existing) return null;

  let resPhoto = resolutionPhotoUrl ?? existing.resolutionPhotoUrl ?? null;
  if (resPhoto && resPhoto.startsWith('data:')) {
    resPhoto = await uploadDataUrlToStorage('outage-photos', resPhoto, `${existing.id}-res`);
  }

  const entry: TimelineEntry = {
    id: 'upd-' + Date.now(),
    old_status: existing.status,
    new_status: newStatus,
    message: message.trim() || `Status updated to ${newStatus.replace('_', ' ')}`,
    updated_by: 'dept',
    updated_by_name: updatedByName,
    created_at: new Date().toISOString(),
  };

  const nextTimeline = [...(existing.timeline ?? []), entry];

  await supabase
    .from('complaints')
    .update({
      status: newStatus,
      resolution_photo_url: resPhoto,
      timeline: nextTimeline,
      updated_at: new Date().toISOString(),
    })
    .eq('id', existing.id);

  // Award reward points ONLY when resolved
  if (newStatus === 'resolved' && existing.status !== 'resolved') {
    const reporter = await fetchCitizenByEmail(existing.reporterEmail);
    if (reporter) {
      await upsertCitizenProfile({ ...reporter, points: reporter.points + 25 });
      await supabase.from('reward_transactions').insert({
        id: 'TX-' + Date.now(),
        user_email: reporter.email,
        user_name: reporter.name,
        action: `Complaint resolved (#${existing.id})`,
        points: 25,
      });
    }

    const allCitizens = await fetchAllCitizens();
    for (const c of allCitizens) {
      if (
        c.email.toLowerCase() !== existing.reporterEmail.toLowerCase() &&
        c.likedComplaintIds.includes(existing.id)
      ) {
        await upsertCitizenProfile({ ...c, points: c.points + 5 });
        await supabase.from('reward_transactions').insert({
          id: 'TX-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          user_email: c.email,
          user_name: c.name,
          action: `Area outage resolved (#${existing.id})`,
          points: 5,
        });
      }
    }
  }

  return {
    ...existing,
    status: newStatus,
    resolutionPhotoUrl: resPhoto,
    timeline: nextTimeline,
  };
}

export async function reassignComplaintOfficerDb(
  complaintId: string,
  officer: DeptAccount
): Promise<void> {
  const supabase = createClient();
  await supabase
    .from('complaints')
    .update({
      assigned_dept_name: officer.departmentName,
      assigned_officer_name: officer.fullName,
      assigned_officer_email: officer.email,
      updated_at: new Date().toISOString(),
    })
    .eq('id', complaintId);
}

export async function toggleAffectedComplaintDb(
  complaintId: string,
  citizenEmail: string
): Promise<{ addedLike: boolean; profile: CitizenProfile | null }> {
  const supabase = createClient();
  const profile = await fetchCitizenByEmail(citizenEmail);
  const complaint = await fetchComplaintById(complaintId);
  if (!profile || !complaint) return { addedLike: false, profile };

  const alreadyLiked = profile.likedComplaintIds.includes(complaintId);
  const nextCount = alreadyLiked
    ? Math.max(1, complaint.affectedCount - 1)
    : complaint.affectedCount + 1;

  const nextLikedIds = alreadyLiked
    ? profile.likedComplaintIds.filter((id) => id !== complaintId)
    : [...profile.likedComplaintIds, complaintId];

  await supabase
    .from('complaints')
    .update({ affected_count: nextCount })
    .eq('id', complaintId);

  const updatedProfile: CitizenProfile = {
    ...profile,
    likedComplaintIds: nextLikedIds,
  };
  await upsertCitizenProfile(updatedProfile);

  return { addedLike: !alreadyLiked, profile: updatedProfile };
}

// ------------------------------------------------------------------
// Warnings
// ------------------------------------------------------------------

export async function fetchAllWarnings(): Promise<WarningNotice[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('officer_warnings')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []).map(mapWarning);
}

export async function fetchWarningsForOfficer(
  email: string,
  area?: string
): Promise<WarningNotice[]> {
  const all = await fetchAllWarnings();
  return all.filter(
    (w) =>
      w.officerEmail.toLowerCase() === email.toLowerCase() ||
      (area && w.area.toLowerCase() === area.toLowerCase())
  );
}

export async function insertOfficerWarning(params: {
  complaintId: string;
  complaintTitle: string;
  area: string;
  officerEmail: string;
  officerName: string;
  departmentName: string;
  message: string;
}): Promise<void> {
  const supabase = createClient();
  await supabase.from('officer_warnings').insert({
    id: 'WARN-' + Date.now(),
    complaint_id: params.complaintId,
    complaint_title: params.complaintTitle,
    area: params.area,
    officer_email: params.officerEmail,
    officer_name: params.officerName,
    department_name: params.departmentName,
    message: params.message,
    sent_by: 'PowerWatch HQ Admin (Rudransh)',
    read: false,
  });

  const officer = await fetchDeptByEmail(params.officerEmail);
  if (officer) {
    await supabase
      .from('department_accounts')
      .update({ warnings_count: (officer.warningsCount ?? 0) + 1 })
      .eq('email', officer.email);
  }
}

export async function markWarningReadDb(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('officer_warnings').update({ read: true }).eq('id', id);
}

// ------------------------------------------------------------------
// Rewards & System Format
// ------------------------------------------------------------------

export async function fetchRewardTransactions(): Promise<RewardTransactionRecord[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from('reward_transactions')
    .select('*')
    .order('created_at', { ascending: false });
  return (data ?? []).map(mapReward);
}

export async function clearAllSupabaseData(): Promise<void> {
  const supabase = createClient();
  await supabase.from('officer_warnings').delete().neq('id', '');
  await supabase.from('reward_transactions').delete().neq('id', '');
  await supabase.from('complaints').delete().neq('id', '');
  await supabase.from('department_accounts').delete().neq('email', '');
  await supabase.from('citizen_profiles').delete().neq('email', '');
}

// ------------------------------------------------------------------
// Realtime Subscription Helper
// ------------------------------------------------------------------

export function subscribeToTable(
  table: 'complaints' | 'department_accounts' | 'officer_warnings' | 'citizen_profiles',
  onChange: () => void
) {
  const supabase = createClient();
  const channel = supabase
    .channel(`realtime-${table}-${Math.random().toString(36).slice(2, 7)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
