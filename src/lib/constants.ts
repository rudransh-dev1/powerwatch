// ============================================================
// PowerWatch — SLA & Reward Constants
// ============================================================
import type { LocationType, Severity, RewardReason } from '@/types';

// ------------------------------------------------------------------
// SLA Deadlines (in hours)
// ------------------------------------------------------------------
export const SLA_HOURS: Record<string, number> = {
  'city_critical': 6,
  'city_moderate': 12,
  'village_critical': 12,
  'village_moderate': 24,
  // Minor severity has the same deadline regardless of location
  'city_minor': 48,
  'village_minor': 48,
};

/**
 * Builds the lookup key for SLA_HOURS.
 */
export function slaKey(locationType: LocationType, severity: Severity): string {
  return `${locationType}_${severity}`;
}

/**
 * Returns the SLA window in hours for a given location + severity.
 */
export function getSLAHours(locationType: LocationType, severity: Severity): number {
  return SLA_HOURS[slaKey(locationType, severity)] ?? 48;
}

// ------------------------------------------------------------------
// Reward Points
// ------------------------------------------------------------------
export const REWARD_POINTS: Record<RewardReason, number> = {
  report_submitted: 10,
  report_verified: 15,
  resolution_bonus: 25,
  streak_bonus: 30,
  fraud_penalty: -50,
  bill_deduction: 0, // Variable — depends on redeemed amount
};

// ------------------------------------------------------------------
// Complaint categories (labels for UI)
// ------------------------------------------------------------------
export const CATEGORY_LABELS: Record<string, string> = {
  outage: 'Power Outage',
  voltage: 'Voltage Fluctuation',
  streetlight: 'Street Light Issue',
  transformer: 'Transformer Problem',
  wiring: 'Faulty Wiring',
  other: 'Other',
};

// ------------------------------------------------------------------
// Status labels (UI-friendly)
// ------------------------------------------------------------------
export const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted',
  acknowledged: 'Acknowledged',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  escalated: 'Escalated',
};
