import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'submitted' | 'acknowledged' | 'in_progress' | 'resolved' | 'escalated' | 'critical' | 'moderate' | 'minor' | 'success' | 'warning' | 'danger';
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: 'bg-gray-100 text-gray-700',
  submitted: 'bg-blue-100 text-blue-700',
  acknowledged: 'bg-purple-100 text-purple-700',
  in_progress: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-700',
  escalated: 'bg-red-100 text-red-700 animate-pulse',
  critical: 'bg-red-100 text-red-700',
  moderate: 'bg-orange-100 text-orange-700',
  minor: 'bg-gray-100 text-gray-600',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-700',
};

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
