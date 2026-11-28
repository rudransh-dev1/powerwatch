'use client';

import { useEffect, useState } from 'react';
import { Award, Zap } from 'lucide-react';
import {
  getCurrentCitizenProfile,
  type CitizenProfile,
  type RewardTransactionRecord,
} from '@/lib/local-store';
import {
  fetchCitizenByEmail,
  fetchRewardTransactions,
} from '@/lib/supabase/db';

const TIERS = [
  { points: 50, rupees: 25 },
  { points: 100, rupees: 50 },
  { points: 200, rupees: 120 },
  { points: 500, rupees: 350 },
];

export default function RewardsPage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [transactions, setTransactions] = useState<RewardTransactionRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      const localP = getCurrentCitizenProfile();
      if (localP?.email) {
        const dbP = await fetchCitizenByEmail(localP.email);
        setProfile(dbP || localP);
        const allTxs = await fetchRewardTransactions();
        setTransactions(
          allTxs.filter((t) => t.userEmail.toLowerCase() === localP.email.toLowerCase())
        );
      }
    };
    load();
  }, []);

  const pts = profile?.points ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Rewards &amp; Bill Deductions</h1>
        <p className="text-sm text-[#525866] mt-1">Earn points for verified reports and deduct them from monthly electricity bills.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#525866]">Available Balance</span>
            <Award className="w-4 h-4 text-[#D97706]" strokeWidth={1.75} />
          </div>
          <p className="text-3xl font-bold font-mono tabular-nums tracking-tight text-[#111827]">
            {pts} <span className="text-sm font-sans font-normal text-[#525866]">pts</span>
          </p>
          <p className="text-xs text-[#525866] mt-2">
            +25 pts credited when your report is resolved • +5 pts when a confirmed area outage is resolved
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#525866]">Bill Deduction Tiers</span>
            <Zap className="w-4 h-4 text-[#D97706]" strokeWidth={1.75} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {TIERS.map((t) => (
              <div key={t.points} className="p-2.5 rounded-lg bg-[#F8F9FA] border border-[#E2E5E9] flex items-center justify-between">
                <span className="font-mono tabular-nums text-xs font-semibold text-[#111827]">{t.points} pts</span>
                <span className="font-mono tabular-nums text-xs font-bold text-[#059669]">₹{t.rupees} off</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E5E9] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E5E9]">
          <h2 className="text-sm font-bold text-[#111827]">Points History</h2>
        </div>
        {transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            No reward transactions yet. Submit or confirm an outage report to earn points.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E5E9]">
            {transactions.map((tx) => (
              <div key={tx.id} className="px-6 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#111827]">{tx.action}</p>
                  <p className="text-xs text-[#525866] font-mono tabular-nums">
                    {new Date(tx.date).toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-sm font-bold text-[#059669]">
                  +{tx.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
