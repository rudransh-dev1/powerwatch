// ============================================================
// PowerWatch — Utility Functions
// ============================================================

import type { Severity, ComplaintStatus, BadgeLevel, DepartmentStatus, UserStatus } from '@/types';

/** Merge Tailwind class names (simple concat — no clsx needed) */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Format a date string to a readable format */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Format a date string to date + time */
export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Get a Tailwind text color class for severity */
export function severityColor(severity: Severity): string {
  const map: Record<string, string> = {
    low: 'text-green-400',
    medium: 'text-yellow-400',
    high: 'text-orange-400',
    critical: 'text-red-400',
    minor: 'text-green-400',
    moderate: 'text-yellow-400',
  };
  return map[severity] ?? 'text-gray-400';
}

/** Get a Tailwind bg color class for severity badges */
export function severityBadgeBg(severity: Severity): string {
  const map: Record<string, string> = {
    low: 'bg-green-900/50 text-green-300',
    medium: 'bg-yellow-900/50 text-yellow-300',
    high: 'bg-orange-900/50 text-orange-300',
    critical: 'bg-red-900/50 text-red-300',
    minor: 'bg-green-900/50 text-green-300',
    moderate: 'bg-yellow-900/50 text-yellow-300',
  };
  return map[severity] ?? 'bg-gray-900/50 text-gray-300';
}

/** Get a Tailwind color class for complaint status */
export function statusColor(status: ComplaintStatus): string {
  const map: Record<string, string> = {
    pending: 'bg-gray-700 text-gray-300',
    assigned: 'bg-blue-900/50 text-blue-300',
    in_progress: 'bg-yellow-900/50 text-yellow-300',
    'in-progress': 'bg-yellow-900/50 text-yellow-300',
    resolved: 'bg-green-900/50 text-green-300',
    rejected: 'bg-red-900/50 text-red-300',
    escalated: 'bg-red-800 text-red-200',
  };
  return map[status] ?? 'bg-gray-700 text-gray-300';
}

/** Get badge color for citizen badge level */
export function badgeColor(level: BadgeLevel | string): string {
  const map: Record<string, string> = {
    bronze: 'text-orange-400',
    silver: 'text-gray-300',
    gold: 'text-yellow-400',
    platinum: 'text-cyan-300',
  };
  if (typeof level === 'string') return map[level] ?? 'text-gray-400';
  return map[level.name?.toLowerCase()] ?? 'text-gray-400';
}

/** Get color for department status */
export function deptStatusColor(status: DepartmentStatus): string {
  const map: Record<DepartmentStatus, string> = {
    pending: 'bg-yellow-900/50 text-yellow-300',
    verified: 'bg-green-900/50 text-green-300',
    suspended: 'bg-red-900/50 text-red-300',
  };
  return map[status];
}

/** Get color for user status */
export function userStatusColor(status: UserStatus): string {
  const map: Record<UserStatus, string> = {
    active: 'bg-green-900/50 text-green-300',
    flagged: 'bg-yellow-900/50 text-yellow-300',
    banned: 'bg-red-900/50 text-red-300',
  };
  return map[status];
}

/** Truncate string to max length */
export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '...' : str;
}

/** Generate a simple ID */
export function generateId(): string {
  return 'PW-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}
