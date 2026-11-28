'use client';
import React, { useState } from 'react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  { id: '1', title: 'Complaint Acknowledged', message: 'Your complaint #PW-001 has been acknowledged by the department.', type: 'status_update', is_read: false, created_at: new Date(Date.now() - 1800000).toISOString() },
  { id: '2', title: 'Points Earned!', message: 'You earned 10 points for submitting a report.', type: 'reward', is_read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', title: 'Work In Progress', message: 'Field team has started working on complaint #PW-003.', type: 'status_update', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
];

const typeIcons: Record<string, string> = {
  status_update: '📋',
  escalation: '🚨',
  reward: '🏆',
  warning: '⚠️',
  new_complaint: '🔔',
};

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">Notifications</h3>
              {unreadCount > 0 && <span className="text-xs text-blue-600 font-medium">{unreadCount} new</span>}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.map(notif => (
                <div key={notif.id} className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${!notif.is_read ? 'bg-blue-50/50' : ''}`}>
                  <div className="flex gap-3">
                    <span className="text-lg">{typeIcons[notif.type] || '🔔'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{notif.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{timeAgo(notif.created_at)}</p>
                    </div>
                    {!notif.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 py-2 text-center border-t border-gray-100">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer">View All</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
