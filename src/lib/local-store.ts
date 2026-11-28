'use client';

export const SERVICE_AREAS = [
  'Bangalore',
  'Mysore',
  'Hubli-Dharwad',
  'Mangalore',
  'Gulbarga',
  'Noida',
  'Pune',
  'Mumbai',
  'Delhi',
  'Chennai',
  'Hyderabad',
] as const;

export const AREA_PLACES: Record<string, string[]> = {
  Bangalore: ['JP Nagar', 'Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar', 'Yelahanka', 'Electronic City', 'Malleshwaram', 'Other'],
  Mysore: ['Vijayanagar', 'Gokulam', 'Kuvempunagar', 'Saraswathipuram', 'Hebbal', 'Nazarbad', 'Jayalakshmipuram', 'Chamundi Hill', 'Other'],
  'Hubli-Dharwad': ['Vidyanagar', 'Keshwapur', 'Sattur', 'Gokul Road', 'Navanagar', 'Other'],
  Mangalore: ['Kadri', 'Bejai', 'Kankanady', 'Surathkal', 'Derebail', 'Other'],
  Gulbarga: ['Sedam Road', 'Super Market', 'Jewargi Colony', 'Shahabad Road', 'Other'],
  Noida: ['Sector 15', 'Sector 18', 'Sector 62', 'Sector 137', 'Greater Noida West', 'Other'],
  Pune: ['Kothrud', 'Hinjewadi', 'Viman Nagar', 'Baner', 'Shivajinagar', 'Other'],
  Mumbai: ['Andheri', 'Bandra', 'Dadar', 'Powai', 'Thane', 'Other'],
  Delhi: ['Dwarka', 'Rohini', 'Saket', 'Lajpat Nagar', 'Karol Bagh', 'Other'],
  Chennai: ['Anna Nagar', 'T. Nagar', 'Velachery', 'Adyar', 'Tambaram', 'Other'],
  Hyderabad: ['Madhapur', 'Gachibowli', 'Banjara Hills', 'Kukatpally', 'Secunderabad', 'Other'],
};

export const UTILITY_BOARDS = [
  'BESCOM',
  'MESCOM',
  'HESCOM',
  'GESCOM',
  'CESC Mysore',
  'MSEDCL',
  'TANGEDCO',
  'KSEB',
  'UPPCL',
  'BSES',
  'Tata Power',
  'Other',
] as const;

export interface CitizenProfile {
  name: string;
  email: string;
  password?: string;
  area: string;
  location: string;
  locationType: 'city' | 'village';
  points: number;
  likedComplaintIds: string[];
  joinedAt: string;
  status?: 'active' | 'flagged' | 'banned';
}

export interface DeptAccount {
  id: string;
  fullName: string;
  departmentName: string;
  area: string;
  zone: string;
  email: string;
  password?: string;
  certificateName: string;
  certificatePreview?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  warningsCount?: number;
}

export interface TimelineEntry {
  id: string;
  old_status: string;
  new_status: string;
  message: string;
  updated_by: string;
  updated_by_name: string;
  created_at: string;
}

export interface LocalComplaint {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'critical' | 'moderate' | 'minor';
  status: 'pending' | 'acknowledged' | 'in_progress' | 'resolved' | 'escalated';
  locationType: 'city' | 'village';
  area: string;
  location: string;
  reporterName: string;
  reporterEmail: string;
  assignedDeptName?: string;
  assignedOfficerName?: string;
  assignedOfficerEmail?: string;
  affectedCount: number;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string;
  photoUrl?: string | null;
  resolutionPhotoUrl?: string | null;
  timeline?: TimelineEntry[];
}

export interface WarningNotice {
  id: string;
  complaintId: string;
  complaintTitle: string;
  area: string;
  officerEmail: string;
  officerName: string;
  departmentName: string;
  message: string;
  sentBy: string;
  createdAt: string;
  read: boolean;
}

export interface RewardTransactionRecord {
  id: string;
  userEmail: string;
  userName: string;
  action: string;
  points: number;
  date: string;
}

const CITIZEN_USERS_KEY = 'powerwatch_citizen_users';
const CURRENT_CITIZEN_KEY = 'powerwatch_current_citizen_email';
const DEPT_REQUESTS_KEY = 'powerwatch_dept_requests';
const COMPLAINTS_KEY = 'powerwatch_complaints';
const WARNINGS_KEY = 'powerwatch_warnings';
const REWARDS_KEY = 'powerwatch_rewards_log';

// ------------------------------------------------------------------
// Citizens
// ------------------------------------------------------------------

export function getCitizenUsers(): Record<string, CitizenProfile> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CITIZEN_USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getAllCitizensList(): CitizenProfile[] {
  return Object.values(getCitizenUsers());
}

export function saveCitizenProfile(profile: CitizenProfile, setCurrent = true): void {
  if (typeof window === 'undefined') return;
  const users = getCitizenUsers();
  const emailKey = profile.email.trim().toLowerCase();
  users[emailKey] = { ...profile, email: emailKey };
  localStorage.setItem(CITIZEN_USERS_KEY, JSON.stringify(users));
  if (setCurrent) {
    localStorage.setItem(CURRENT_CITIZEN_KEY, emailKey);
  }
}

export function getCitizenByEmail(email: string): CitizenProfile | null {
  const users = getCitizenUsers();
  return users[email.trim().toLowerCase()] ?? null;
}

export function getCurrentCitizenProfile(): CitizenProfile | null {
  if (typeof window === 'undefined') return null;
  let email = localStorage.getItem(CURRENT_CITIZEN_KEY);
  if (!email) {
    const cookie = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('powerwatch_citizen='));
    if (cookie) {
      email = decodeURIComponent(cookie.split('=')[1] || '');
    }
  }
  if (!email) return null;
  return getCitizenByEmail(email);
}

// ------------------------------------------------------------------
// Departments & Area Officer Routing
// ------------------------------------------------------------------

export function getDeptAccounts(): DeptAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DEPT_REQUESTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDeptAccounts(accounts: DeptAccount[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DEPT_REQUESTS_KEY, JSON.stringify(accounts));
}

export function getCurrentDeptAccount(): DeptAccount | null {
  if (typeof window === 'undefined') return null;
  const cookie = document.cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('powerwatch_dept='));
  if (!cookie) return null;
  const email = decodeURIComponent(cookie.split('=')[1] || '').toLowerCase();
  if (!email) return null;
  return getDeptAccounts().find((d) => d.email.toLowerCase() === email) ?? null;
}

export function findOfficerForArea(area: string): DeptAccount | null {
  const accounts = getDeptAccounts().filter((d) => d.status === 'approved');
  const cleanArea = area.trim().toLowerCase();
  return (
    accounts.find(
      (d) =>
        d.area?.toLowerCase() === cleanArea ||
        d.zone?.toLowerCase().includes(cleanArea) ||
        cleanArea.includes(d.area?.toLowerCase() || '')
    ) ?? null
  );
}

// ------------------------------------------------------------------
// Complaints (Real data only — zero fake seed complaints)
// ------------------------------------------------------------------

export function getAllComplaints(): LocalComplaint[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(COMPLAINTS_KEY);
    const list: LocalComplaint[] = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    // Auto-escalate any unresolved complaint whose SLA deadline has passed
    let changed = false;
    const synced = list.map((c) => {
      if (c.status !== 'resolved' && c.status !== 'escalated' && new Date(c.slaDeadline).getTime() <= now) {
        changed = true;
        return { ...c, status: 'escalated' as const };
      }
      return c;
    });
    if (changed) {
      localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(synced));
    }
    return synced;
  } catch {
    return [];
  }
}

export function addComplaint(complaint: LocalComplaint): LocalComplaint[] {
  const officer = findOfficerForArea(complaint.area);
  const enriched: LocalComplaint = {
    ...complaint,
    assignedDeptName: officer?.departmentName ?? complaint.assignedDeptName ?? 'Unassigned (Pending Area Officer)',
    assignedOfficerName: officer?.fullName ?? complaint.assignedOfficerName ?? 'Unassigned',
    assignedOfficerEmail: officer?.email ?? complaint.assignedOfficerEmail ?? '',
  };

  const existing = getAllComplaints();
  const updated = [enriched, ...existing];
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(updated));

  return updated;
}

export function getComplaintById(id: string): LocalComplaint | null {
  const cleanId = id.replace(/^#/, '').toLowerCase();
  return getAllComplaints().find((c) => c.id.toLowerCase() === cleanId) ?? null;
}

export function updateComplaintStatus(
  id: string,
  newStatus: LocalComplaint['status'],
  message: string,
  updatedByName = 'Department Officer',
  resolutionPhotoUrl?: string | null
): LocalComplaint | null {
  const complaints = getAllComplaints();
  const cleanId = id.replace(/^#/, '').toLowerCase();
  let updatedItem: LocalComplaint | null = null;

  const next = complaints.map((c) => {
    if (c.id.toLowerCase() !== cleanId) return c;
    const prevTimeline = c.timeline ?? [
      {
        id: 'init-' + c.id,
        old_status: '',
        new_status: 'submitted',
        message: 'Complaint registered by citizen.',
        updated_by: 'sys',
        updated_by_name: 'System',
        created_at: c.createdAt,
      },
    ];
    const entry: TimelineEntry = {
      id: 'upd-' + Date.now(),
      old_status: c.status,
      new_status: newStatus,
      message: message.trim() || `Status updated to ${newStatus.replace('_', ' ')}`,
      updated_by: 'dept',
      updated_by_name: updatedByName,
      created_at: new Date().toISOString(),
    };

    updatedItem = {
      ...c,
      status: newStatus,
      updatedAt: new Date().toISOString(),
      resolutionPhotoUrl: resolutionPhotoUrl ?? c.resolutionPhotoUrl,
      timeline: [...prevTimeline, entry],
    };
    return updatedItem;
  });

  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(next));

  if (updatedItem && newStatus === 'resolved') {
    const resolved = updatedItem as LocalComplaint;
    const reporter = getCitizenByEmail(resolved.reporterEmail);
    if (reporter) {
      saveCitizenProfile(
        {
          ...reporter,
          points: reporter.points + 25,
        },
        false
      );
      logRewardTransaction({
        userEmail: reporter.email,
        userName: reporter.name,
        action: `Complaint resolved (#${resolved.id})`,
        points: 25,
      });
    }

    // Also reward +5 pts to other citizens who confirmed "I'm Also Affected"
    const allUsers = getAllCitizensList();
    allUsers.forEach((u) => {
      if (
        u.email.toLowerCase() !== resolved.reporterEmail.toLowerCase() &&
        u.likedComplaintIds.includes(resolved.id)
      ) {
        saveCitizenProfile(
          {
            ...u,
            points: u.points + 5,
          },
          false
        );
        logRewardTransaction({
          userEmail: u.email,
          userName: u.name,
          action: `Area outage resolved (#${resolved.id})`,
          points: 5,
        });
      }
    });
  }

  return updatedItem;
}

export function reassignComplaintOfficer(complaintId: string, officer: DeptAccount): void {
  const complaints = getAllComplaints();
  const next = complaints.map((c) => {
    if (c.id !== complaintId) return c;
    return {
      ...c,
      assignedDeptName: officer.departmentName,
      assignedOfficerName: officer.fullName,
      assignedOfficerEmail: officer.email,
      updatedAt: new Date().toISOString(),
    };
  });
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(next));
}

export function toggleAffectedComplaint(complaintId: string, citizenEmail: string): {
  complaints: LocalComplaint[];
  profile: CitizenProfile | null;
  addedLike: boolean;
} {
  const complaints = getAllComplaints();
  const profile = getCitizenByEmail(citizenEmail);
  if (!profile) {
    return { complaints, profile: null, addedLike: false };
  }

  const alreadyLiked = profile.likedComplaintIds.includes(complaintId);
  const updatedComplaints = complaints.map((c) => {
    if (c.id !== complaintId) return c;
    return {
      ...c,
      affectedCount: alreadyLiked ? Math.max(1, c.affectedCount - 1) : c.affectedCount + 1,
    };
  });

  const updatedProfile: CitizenProfile = {
    ...profile,
    likedComplaintIds: alreadyLiked
      ? profile.likedComplaintIds.filter((id) => id !== complaintId)
      : [...profile.likedComplaintIds, complaintId],
  };

  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(updatedComplaints));
  saveCitizenProfile(updatedProfile);

  return { complaints: updatedComplaints, profile: updatedProfile, addedLike: !alreadyLiked };
}

export function locationsMatch(locA: string, locB: string): boolean {
  const a = locA.trim().toLowerCase();
  const b = locB.trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;

  const wordsA = a.split(/[\s,.-]+/).filter((w) => w.length >= 3 && w !== 'village' && w !== 'road' && w !== 'area');
  const wordsB = b.split(/[\s,.-]+/).filter((w) => w.length >= 3 && w !== 'village' && w !== 'road' && w !== 'area');
  return wordsA.some((w) => wordsB.includes(w));
}

// ------------------------------------------------------------------
// Admin Warnings to Department Officers
// ------------------------------------------------------------------

export function getAllWarnings(): WarningNotice[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(WARNINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function sendOfficerWarning(params: {
  complaintId: string;
  complaintTitle: string;
  area: string;
  officerEmail: string;
  officerName: string;
  departmentName: string;
  message: string;
}): WarningNotice {
  const warnings = getAllWarnings();
  const notice: WarningNotice = {
    id: 'WARN-' + Date.now(),
    ...params,
    sentBy: 'PowerWatch HQ Admin (Rudransh)',
    createdAt: new Date().toISOString(),
    read: false,
  };
  localStorage.setItem(WARNINGS_KEY, JSON.stringify([notice, ...warnings]));

  // Increment warningsCount on the officer account
  const depts = getDeptAccounts();
  const updatedDepts = depts.map((d) =>
    d.email.toLowerCase() === params.officerEmail.toLowerCase()
      ? { ...d, warningsCount: (d.warningsCount ?? 0) + 1 }
      : d
  );
  saveDeptAccounts(updatedDepts);

  return notice;
}

export function getWarningsForOfficer(email: string, area?: string): WarningNotice[] {
  const all = getAllWarnings();
  return all.filter(
    (w) =>
      w.officerEmail.toLowerCase() === email.toLowerCase() ||
      (area && w.area.toLowerCase() === area.toLowerCase())
  );
}

export function markWarningRead(warningId: string): void {
  const all = getAllWarnings();
  const next = all.map((w) => (w.id === warningId ? { ...w, read: true } : w));
  localStorage.setItem(WARNINGS_KEY, JSON.stringify(next));
}

// ------------------------------------------------------------------
// Rewards Log
// ------------------------------------------------------------------

export function getRewardTransactions(): RewardTransactionRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(REWARDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function logRewardTransaction(tx: Omit<RewardTransactionRecord, 'id' | 'date'>): void {
  if (typeof window === 'undefined') return;
  const list = getRewardTransactions();
  const entry: RewardTransactionRecord = {
    ...tx,
    id: 'TX-' + Date.now() + Math.floor(Math.random() * 100),
    date: new Date().toISOString(),
  };
  localStorage.setItem(REWARDS_KEY, JSON.stringify([entry, ...list]));
}

export function clearAllAppData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CITIZEN_USERS_KEY);
  localStorage.removeItem(CURRENT_CITIZEN_KEY);
  localStorage.removeItem(DEPT_REQUESTS_KEY);
  localStorage.removeItem(COMPLAINTS_KEY);
  localStorage.removeItem(WARNINGS_KEY);
  localStorage.removeItem(REWARDS_KEY);
  document.cookie = 'powerwatch_citizen=; path=/; max-age=0';
  document.cookie = 'powerwatch_dept=; path=/; max-age=0';
}
