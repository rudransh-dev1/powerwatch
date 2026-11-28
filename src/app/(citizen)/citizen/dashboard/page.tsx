'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  MapPin,
  FileText,
  CheckCircle2,
  Clock,
  Award,
  ThumbsUp,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import {
  getCurrentCitizenProfile,
  saveCitizenProfile,
  type CitizenProfile,
  type LocalComplaint,
} from '@/lib/local-store';
import {
  fetchAllComplaints,
  fetchCitizenByEmail,
  subscribeToTable,
  toggleAffectedComplaintDb,
} from '@/lib/supabase/db';

function StatusPill({ status }: { status: string }) {
  const cfg: Record<string, { text: string; dot: string; bg: string }> = {
    resolved: { text: 'text-[#059669]', dot: 'bg-[#059669]', bg: 'bg-[#059669]/10' },
    escalated: { text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', bg: 'bg-[#DC2626]/10' },
    pending: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    acknowledged: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    in_progress: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
  };
  const c = cfg[status] || cfg.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status.replace('_', ' ')}
    </span>
  );
}

function SeverityPill({ severity }: { severity: string }) {
  const cfg: Record<string, { text: string; dot: string; bg: string }> = {
    critical: { text: 'text-[#DC2626]', dot: 'bg-[#DC2626]', bg: 'bg-[#DC2626]/10' },
    moderate: { text: 'text-[#D97706]', dot: 'bg-[#D97706]', bg: 'bg-[#D97706]/10' },
    minor: { text: 'text-[#059669]', dot: 'bg-[#059669]', bg: 'bg-[#059669]/10' },
  };
  const c = cfg[severity] || cfg.minor;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {severity}
    </span>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getBadgeInfo(points: number) {
  if (points >= 300) return { current: 'Guardian', next: 'Max Tier', target: 500 };
  if (points >= 150) return { current: 'Watchdog', next: 'Guardian', target: 300 };
  if (points >= 50) return { current: 'Scout', next: 'Watchdog', target: 150 };
  return { current: 'Novice', next: 'Scout', target: 50 };
}

export default function CitizenDashboardPage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [complaints, setComplaints] = useState<LocalComplaint[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const localP = getCurrentCitizenProfile();
      if (localP?.email) {
        const dbP = await fetchCitizenByEmail(localP.email);
        const activeP = dbP || localP;
        setProfile(activeP);
        if (dbP) saveCitizenProfile({ ...dbP, password: localP.password });
      }
      setComplaints(await fetchAllComplaints());
    };
    load();

    const unsubComplaints = subscribeToTable('complaints', load);
    const unsubProfiles = subscribeToTable('citizen_profiles', load);
    return () => {
      unsubComplaints();
      unsubProfiles();
    };
  }, []);

  const displayName = profile?.name || 'Citizen';
  const userArea = profile?.area || 'Your Area';
  const userLocation = profile?.location || '';
  const userPoints = profile?.points ?? 0;
  const badge = getBadgeInfo(userPoints);

  const myComplaints = profile
    ? complaints.filter(
        (c) =>
          c.reporterEmail.toLowerCase() === profile.email.toLowerCase() &&
          c.area?.toLowerCase() === profile.area?.toLowerCase()
      )
    : [];

  const areaComplaints = profile?.area
    ? complaints.filter(
        (c) =>
          c.area?.toLowerCase() === profile.area.toLowerCase() &&
          c.status !== 'resolved'
      )
    : [];

  const handleToggleAffected = async (complaintId: string) => {
    if (!profile) return;
    const result = await toggleAffectedComplaintDb(complaintId, profile.email);
    if (result.profile) {
      setProfile(result.profile);
      saveCitizenProfile({ ...result.profile, password: profile.password });
    }
    setComplaints(await fetchAllComplaints());
    setToast(
      result.addedLike
        ? 'Confirmed "I\'m Also Affected". +5 points will be awarded once resolved.'
        : 'Removed affected confirmation.'
    );
    setTimeout(() => setToast(null), 3000);
  };

  const resolvedCount = myComplaints.filter((c) => c.status === 'resolved').length;
  const pendingCount = myComplaints.filter((c) => c.status !== 'resolved').length;

  const stats = [
    { label: 'My Reports', value: myComplaints.length, icon: FileText },
    { label: 'Resolved', value: resolvedCount, icon: CheckCircle2 },
    { label: 'Active / Pending', value: pendingCount, icon: Clock },
    { label: 'Reward Points', value: userPoints, icon: Award },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111827] text-white px-4 py-2.5 rounded-lg text-xs font-medium border border-[#242933]">
          {toast}
        </div>
      )}

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Welcome back, {displayName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#525866]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#E2E5E9] text-[#111827] font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.75} />
              {userArea}{userLocation ? ` — ${userLocation}` : ''}
            </span>
            <span>{profile?.email}</span>
          </div>
        </div>
        <Link
          href="/citizen/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Report Outage
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white rounded-xl border border-[#E2E5E9] p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#525866]">{stat.label}</span>
                <Icon className="w-4 h-4 text-[#525866]" strokeWidth={1.75} />
              </div>
              <p className="text-2xl font-bold tracking-tight tabular-nums font-mono text-[#111827]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Active Outages in Your Area */}
      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5E9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">
              Active Outages in {userArea}
            </h2>
            <p className="text-xs text-[#525866] mt-0.5">
              Confirm neighbor reports with &ldquo;I&apos;m Also Affected&rdquo; instead of filing duplicates.
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-medium px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#E2E5E9] text-[#111827] w-fit">
            {areaComplaints.length} active
          </span>
        </div>

        {areaComplaints.length === 0 ? (
          <div className="p-6 text-center text-sm text-[#525866]">
            No active outages reported in <strong className="text-[#111827]">{userArea}</strong> right now.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E5E9]">
            {areaComplaints.map((c) => {
              const isLiked = profile?.likedComplaintIds.includes(c.id) ?? false;
              return (
                <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/citizen/track/${c.id}`} className="font-mono text-xs font-bold text-[#D97706] hover:underline">
                        #{c.id}
                      </Link>
                      <SeverityPill severity={c.severity} />
                      <StatusPill status={c.status} />
                    </div>
                    <p className="font-semibold text-[#111827] text-sm">{c.title}</p>
                    <p className="text-xs text-[#525866] flex flex-wrap items-center gap-2">
                      <span>{c.location}</span>
                      <span>•</span>
                      <span>By {c.reporterName}</span>
                      {c.assignedOfficerName && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-[#111827]">
                            <UserCheck className="w-3 h-3 text-[#525866]" strokeWidth={1.75} />
                            {c.assignedOfficerName} ({c.assignedDeptName})
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleAffected(c.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer border shrink-0 font-mono tabular-nums ${
                      isLiked
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-[#111827] border-[#E2E5E9] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {isLiked ? "I'm Affected" : "I'm Also Affected"} ({c.affectedCount})
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Complaints + Points */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E5E9] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">My Submitted Reports</h2>
            <Link href="/citizen/history" className="inline-flex items-center gap-1 text-xs text-[#D97706] hover:underline font-semibold">
              View all
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {myComplaints.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-[#525866] text-sm mb-3">You haven&apos;t submitted any reports yet.</p>
              <Link
                href="/citizen/report"
                className="inline-block px-4 py-2 bg-[#111827] text-white text-xs font-semibold rounded-lg"
              >
                Submit First Report (+10 pts)
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#F8F9FA] text-left text-xs font-medium text-[#525866] uppercase">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Severity</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5E9]">
                  {myComplaints.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F8F9FA]">
                      <td className="px-5 py-3.5">
                        <Link href={`/citizen/track/${c.id}`} className="font-mono text-xs font-semibold text-[#D97706] hover:underline">
                          #{c.id}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-[#111827] max-w-[200px] truncate">{c.title}</td>
                      <td className="px-5 py-3.5"><SeverityPill severity={c.severity} /></td>
                      <td className="px-5 py-3.5"><StatusPill status={c.status} /></td>
                      <td className="px-5 py-3.5 text-xs text-[#525866] font-mono tabular-nums">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Points Card */}
        <div className="bg-white rounded-xl border border-[#E2E5E9] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-medium text-[#525866]">Reward Balance</span>
              <Award className="w-4 h-4 text-[#D97706]" strokeWidth={1.75} />
            </div>
            <p className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#111827]">
              {userPoints} <span className="text-sm font-sans font-normal text-[#525866]">pts</span>
            </p>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#525866] mb-1.5">
                <span className="font-medium text-[#111827]">{badge.current}</span>
                <span>{badge.next}</span>
              </div>
              <div className="w-full bg-[#F8F9FA] border border-[#E2E5E9] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#D97706] h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (userPoints / badge.target) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-[#525866] mt-1.5 font-mono tabular-nums">
                {Math.max(0, badge.target - userPoints)} pts to {badge.next}
              </p>
            </div>
          </div>

          <Link
            href="/citizen/rewards"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] hover:underline"
          >
            Redeem for Bill Deductions
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
