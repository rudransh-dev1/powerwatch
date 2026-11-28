'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { type RewardTransactionRecord } from '@/lib/local-store';
import { fetchRewardTransactions } from '@/lib/supabase/db';

export default function AdminRewardsPage() {
  const [txs, setTxs] = useState<RewardTransactionRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      setTxs(await fetchRewardTransactions());
    };
    load();
  }, []);

  const totalPoints = txs.reduce((acc, t) => acc + t.points, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">Rewards Ledger</h1>
          <p className="text-sm text-[#8B949E] font-mono tabular-nums">{totalPoints} total points issued</p>
        </div>
        <Gift className="w-5 h-5 text-[#8B949E]" strokeWidth={1.75} />
      </div>

      <div className="bg-[#14171C] border border-[#242933] rounded-xl overflow-hidden">
        {txs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8B949E]">
            No reward transactions recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#242933]">
            {txs.map((t) => (
              <div key={t.id} className="px-6 py-3.5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#F3F4F6]">{t.userName} — {t.action}</p>
                  <p className="text-xs text-[#8B949E] font-mono tabular-nums">
                    {t.userEmail} • {new Date(t.date).toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-sm font-bold text-[#059669]">+{t.points}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
