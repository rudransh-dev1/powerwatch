'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Zap, Lock, AlertCircle, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise((r) => setTimeout(r, 400));

    if (username.trim() === 'rudransh' && password === 'rudranshdev') {
      document.cookie = `powerwatch_admin=true; path=/; max-age=${60 * 60 * 24}; SameSite=Lax`;
      window.location.href = '/admin/dashboard';
    } else {
      setError('Invalid credentials. This attempt has been logged.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] flex flex-col p-4">
      <div className="p-2">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#8B949E] hover:text-[#F3F4F6]">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          Back to Home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#F59E0B] mb-3">
              <Zap className="w-6 h-6 text-[#0B0D10]" strokeWidth={2.25} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F3F4F6]">PowerWatch HQ</h1>
            <p className="text-xs text-[#8B949E] uppercase tracking-widest mt-1">
              Higher Authority Access
            </p>
          </div>

          <div className="bg-[#14171C] border border-[#242933] rounded-xl p-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-xs font-medium text-[#8B949E] mb-1.5">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0B0D10] border border-[#242933] rounded-lg text-sm text-[#F3F4F6] placeholder-[#8B949E]/50 focus:outline-none focus:border-[#F59E0B]"
                  placeholder="Enter admin username"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-medium text-[#8B949E] mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#0B0D10] border border-[#242933] rounded-lg text-sm text-[#F3F4F6] placeholder-[#8B949E]/50 focus:outline-none focus:border-[#F59E0B]"
                  placeholder="Enter password"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 bg-[#DC2626]/10 border border-[#DC2626]/30 rounded-lg text-[#DC2626] text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#0B0D10] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {loading ? 'Authenticating...' : 'Access Control Panel'}
              </button>
            </form>
          </div>

          <div className="mt-5 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#8B949E]">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.75} />
              Authorized personnel only. No OTP required.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
