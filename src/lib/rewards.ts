// ============================================================
// PowerWatch — Rewards Calculation Engine
// ============================================================
import type { BadgeLevel, RewardReason } from '@/types';
import { REWARD_POINTS } from './constants';

// ------------------------------------------------------------------
// Core points calculation
// ------------------------------------------------------------------

/**
 * Calculate reward points for a given action.
 *
 * @param action  - The reward reason / action type.
 * @param extraInfo - Optional overrides (e.g. custom bill_deduction amount).
 * @returns The number of points (can be negative for penalties).
 */
export function calculateRewardPoints(
  action: RewardReason,
  extraInfo?: { customPoints?: number },
): number {
  // For bill_deduction, the caller can supply the actual deducted value
  if (action === 'bill_deduction' && extraInfo?.customPoints !== undefined) {
    return extraInfo.customPoints;
  }
  return REWARD_POINTS[action] ?? 0;
}

// ------------------------------------------------------------------
// Points → Rupees conversion tiers
// ------------------------------------------------------------------

interface RedemptionTier {
  points: number;
  rupees: number;
}

const REDEMPTION_TIERS: RedemptionTier[] = [
  { points: 500, rupees: 350 },
  { points: 200, rupees: 120 },
  { points: 100, rupees: 50 },
  { points: 50, rupees: 25 },
];

/**
 * Converts accumulated points to their rupee equivalent using
 * the best matching tier.
 *
 * Returns 0 if the user doesn't have enough points for any tier.
 */
export function getPointsToRupees(points: number): number {
  for (const tier of REDEMPTION_TIERS) {
    if (points >= tier.points) {
      // How many full redemptions fit?
      const count = Math.floor(points / tier.points);
      return count * tier.rupees;
    }
  }
  return 0;
}

// ------------------------------------------------------------------
// Badge levels
// ------------------------------------------------------------------

interface BadgeThreshold {
  min: number;
  name: string;
}

const BADGE_THRESHOLDS: BadgeThreshold[] = [
  { min: 300, name: 'Guardian' },
  { min: 150, name: 'Watchdog' },
  { min: 50, name: 'Scout' },
  { min: 0, name: 'Novice' },
];

/**
 * Returns the badge level for a user's total accumulated points.
 */
export function getBadgeLevel(totalPoints: number): BadgeLevel {
  for (let i = 0; i < BADGE_THRESHOLDS.length; i++) {
    const threshold = BADGE_THRESHOLDS[i];
    if (totalPoints >= threshold.min) {
      // Next threshold is the previous entry in the sorted list (higher min)
      const nextThreshold =
        i === 0 ? threshold.min + 200 : BADGE_THRESHOLDS[i - 1].min;

      return {
        level: BADGE_THRESHOLDS.length - i,
        name: threshold.name,
        nextThreshold,
      };
    }
  }

  // Fallback (should not reach here)
  return { level: 1, name: 'Novice', nextThreshold: 50 };
}
