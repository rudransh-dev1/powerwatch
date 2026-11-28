// ============================================================
// PowerWatch — Shared Types
// ============================================================

/** Complaint severity levels */
export type Severity = 'low' | 'medium' | 'high' | 'critical' | 'minor' | 'moderate';

/** Complaint statuses */
export type ComplaintStatus =
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'in-progress'
  | 'resolved'
  | 'rejected'
  | 'escalated';

/** Location types */
export type LocationType = 'city' | 'village' | 'town' | 'industrial';

/** Reward reason types */
export type RewardReason =
  | 'report_submitted'
  | 'report_verified'
  | 'resolution_bonus'
  | 'streak_bonus'
  | 'fraud_penalty'
  | 'bill_deduction';

/** Badge level info object */
export interface BadgeLevel {
  level: number;
  name: string;
  nextThreshold: number;
}

/** Department verification status */
export type DepartmentStatus = 'pending' | 'verified' | 'suspended';

/** User account status */
export type UserStatus = 'active' | 'flagged' | 'banned';

/** Status update for timeline tracking */
export interface StatusUpdate {
  id: string;
  complaint_id: string;
  old_status: string;
  new_status: string;
  message?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
}

// ------------------------------------------------------------
// Core Entities
// ------------------------------------------------------------

export interface Complaint {
  id: string;
  title: string;
  description: string;
  reporterName: string;
  reporterEmail: string;
  department: string;
  status: ComplaintStatus;
  severity: Severity;
  category?: string;
  locationType: LocationType;
  location: string;
  createdAt: string;
  updatedAt: string;
  slaDeadline: string;
  isEscalated: boolean;
  imageUrl?: string;
  timeOverdue?: string;
  resolutionNote?: string;
}

export interface Department {
  id: string;
  name: string;
  email: string;
  region: string;
  status: DepartmentStatus;
  complaintsHandled: number;
  avgResolutionTime: string;
  rating: number;
  slaCompliance: number;
  createdAt: string;
}

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
  reportsCount: number;
  points: number;
  badgeLevel: BadgeLevel;
  joinedAt: string;
  status: UserStatus;
}

export interface RewardTransaction {
  id: string;
  userId: string;
  userName: string;
  action: string;
  points: number;
  billDeduction: number;
  date: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  actor: string;
  portal: 'citizen' | 'department' | 'admin';
  timestamp: string;
  details: string;
}

export interface DepartmentPerformance {
  name: string;
  complaintsHandled: number;
  avgTime: string;
  slaRate: number;
  rating: number;
}

export interface SLAConfig {
  id: string;
  locationType: LocationType;
  severity: Severity;
  deadlineHours: number;
}

export interface PointsConfig {
  id: string;
  action: string;
  description: string;
  points: number;
}

export interface EscalationAction {
  type: 'reassign' | 'warning' | 'contact' | 'override_resolve';
  complaintId: string;
  note: string;
}
