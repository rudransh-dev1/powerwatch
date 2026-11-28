// ============================================================
// PowerWatch — Escalation Logic
// ============================================================
import type { Complaint } from '@/types';

/** Escalation urgency levels */
export type EscalationUrgency = 'normal' | 'warning' | 'critical' | 'breached';

// ------------------------------------------------------------------
// Core checks
// ------------------------------------------------------------------

/**
 * Returns true when a complaint's SLA deadline has passed and it
 * hasn't been resolved yet.
 */
export function shouldEscalate(complaint: Complaint): boolean {
  // Already resolved — no escalation needed
  if (complaint.status === 'resolved') return false;

  const deadline = new Date(complaint.slaDeadline).getTime();
  return Date.now() > deadline;
}

// ------------------------------------------------------------------
// SLA percentage
// ------------------------------------------------------------------

/**
 * Returns the SLA consumption percentage (0–100+).
 * Values above 100 mean the SLA has been breached.
 *
 *   0% = just submitted
 * 100% = deadline reached
 * 150% = 50 % past the deadline
 */
export function getSLAPercentage(complaint: Complaint): number {
  const created = new Date(complaint.createdAt).getTime();
  const deadline = new Date(complaint.slaDeadline).getTime();
  const totalWindow = deadline - created;

  // Guard against zero-width window
  if (totalWindow <= 0) return 100;

  const elapsed = Date.now() - created;
  return Math.round((elapsed / totalWindow) * 100);
}

// ------------------------------------------------------------------
// Urgency classification
// ------------------------------------------------------------------

/**
 * Maps the SLA consumption percentage to a human-friendly urgency
 * level used for UI colour coding and alerts.
 *
 * | % consumed | urgency   |
 * |-----------|-----------|
 * | 0–59      | normal    |
 * | 60–84     | warning   |
 * | 85–99     | critical  |
 * | 100+      | breached  |
 */
export function getEscalationUrgency(complaint: Complaint): EscalationUrgency {
  // Resolved complaints are always "normal"
  if (complaint.status === 'resolved') return 'normal';

  const pct = getSLAPercentage(complaint);

  if (pct >= 100) return 'breached';
  if (pct >= 85) return 'critical';
  if (pct >= 60) return 'warning';
  return 'normal';
}
