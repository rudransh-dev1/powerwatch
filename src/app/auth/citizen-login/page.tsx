'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  AREA_PLACES,
  SERVICE_AREAS,
  getCitizenByEmail,
  saveCitizenProfile,
} from '@/lib/local-store';
import {
  fetchCitizenByEmail,
  upsertCitizenProfile,
} from '@/lib/supabase/db';

export default function CitizenLoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [area, setArea] = useState<string>(SERVICE_AREAS[0]);
  const [place, setPlace] = useState<string>(AREA_PLACES[SERVICE_AREAS[0]][0]);
  const [location, setLocation] = useState('');
  const [locationType, setLocationType] = useState<'city' | 'village'>('city');

  // OTP state (used for both Sign In and Sign Up)
  const [otpStep, setOtpStep] = useState<'form' | 'verify'>('form');
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
        setError('Google OAuth requires Supabase credentials in .env.local. Use Gmail + OTP below.');
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/citizen/dashboard' },
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const triggerOtp = async (targetEmail: string) => {
    try {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({ email: targetEmail });
      if (!otpError) {
        setOtpMessage(`OTP sent to ${targetEmail}. Check your Gmail inbox (or spam).`);
        setGeneratedOtp(null);
        setPendingEmail(targetEmail);
        setOtpStep('verify');
        return;
      }
    } catch {
      // Fallback if SMTP rate-limited
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setOtpMessage(`Verification Code for ${targetEmail}: ${code}`);
    setPendingEmail(targetEmail);
    setOtpStep('verify');
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = loginEmail.trim().toLowerCase();

    setOtpLoading(true);
    try {
      const dbUser = await fetchCitizenByEmail(trimmedEmail);
      const localUser = getCitizenByEmail(trimmedEmail);
      const existing = dbUser || localUser;

      if (!existing) {
        setError('No account found with this email. Please switch to Sign Up first.');
        setOtpLoading(false);
        return;
      }
      if (localUser?.password && localUser.password !== loginPassword) {
        setError('Incorrect password. Please try again.');
        setOtpLoading(false);
        return;
      }

      await triggerOtp(trimmedEmail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid Gmail / email address.');
      return;
    }
    const finalLocation = place === 'Other' ? location.trim() : place;
    if (!name.trim() || !finalLocation || password.length < 4) {
      setError('Please enter your name, locality/place, and a password (4+ characters).');
      return;
    }

    setOtpLoading(true);
    try {
      const dbUser = await fetchCitizenByEmail(trimmedEmail);
      const localUser = getCitizenByEmail(trimmedEmail);
      if (dbUser || localUser) {
        setError('You already have an account with this email. Please switch to Sign In and login with your password.');
        setOtpLoading(false);
        return;
      }

      await triggerOtp(trimmedEmail);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanOtp = otpInput.trim();
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit OTP.');
      return;
    }

    setOtpLoading(true);
    try {
      if (!generatedOtp) {
        const supabase = createClient();
        const { error: verifyError } = await supabase.auth.verifyOtp({
          email: pendingEmail,
          token: cleanOtp,
          type: 'email',
        });
        if (verifyError) throw verifyError;
      } else {
        if (cleanOtp !== generatedOtp) {
          setError('Invalid OTP. Please check the code and try again.');
          setOtpLoading(false);
          return;
        }
      }

      if (mode === 'signup') {
        const finalLocation = place === 'Other' ? location.trim() : place;
        const newProfile = {
          name: name.trim(),
          email: pendingEmail,
          password,
          area,
          location: finalLocation,
          locationType,
          points: 0,
          likedComplaintIds: [] as string[],
          joinedAt: new Date().toISOString(),
          status: 'active' as const,
        };
        await upsertCitizenProfile(newProfile);
        saveCitizenProfile(newProfile);
      } else {
        const dbUser = await fetchCitizenByEmail(pendingEmail);
        const localUser = getCitizenByEmail(pendingEmail);
        const profile = dbUser || localUser;
        if (profile) {
          saveCitizenProfile({ ...profile, password: localUser?.password || loginPassword });
        }
      }

      document.cookie = `powerwatch_citizen=${encodeURIComponent(pendingEmail)}; path=/; max-age=${60 * 60 * 24}; SameSite=Lax`;
      window.location.href = '/citizen/dashboard';
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
      setOtpLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      <header className="w-full px-6 py-4">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#525866] hover:text-[#111827]">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          Back to Home
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-[#111827] rounded-xl mb-3">
              <Zap className="w-6 h-6 text-[#D97706]" strokeWidth={2} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">NagrikConnect</h1>
            <p className="text-sm text-[#525866] mt-0.5">Citizen Outage Reporting Portal</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-7">
            {otpStep === 'verify' ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Verify Gmail OTP</h2>
                  <p className="text-xs text-[#525866]">Enter the 6-digit code sent to {pendingEmail}</p>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#DC2626] text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>{error}</span>
                  </div>
                )}

                {otpMessage && (
                  <div className="p-3 rounded-lg bg-[#D97706]/10 border border-[#D97706]/20 text-[#111827] text-xs font-medium">
                    {otpMessage}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#111827] mb-1">6-Digit OTP</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full px-3 py-2.5 border border-[#E2E5E9] rounded-lg text-[#111827] text-center tracking-[0.4em] font-mono tabular-nums text-lg focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setOtpStep('form'); setOtpInput(''); setError(null); }}
                    className="px-4 py-2.5 border border-[#E2E5E9] text-[#525866] hover:text-[#111827] rounded-lg text-sm font-medium cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="flex-1 py-2.5 bg-[#111827] hover:bg-[#1F2937] text-white font-semibold rounded-lg text-sm cursor-pointer"
                  >
                    {otpLoading ? 'Verifying...' : 'Verify & Continue'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F8F9FA] border border-[#E2E5E9] rounded-lg mb-5">
                  <button
                    type="button"
                    onClick={() => { setMode('signin'); setError(null); }}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      mode === 'signin' ? 'bg-white text-[#111827] border border-[#E2E5E9]' : 'text-[#525866]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('signup'); setError(null); }}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      mode === 'signup' ? 'bg-white text-[#111827] border border-[#E2E5E9]' : 'text-[#525866]'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#DC2626] text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white hover:bg-[#F8F9FA] border border-[#E2E5E9] text-[#111827] text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  {loading ? 'Connecting...' : 'Continue with Google'}
                </button>

                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#E2E5E9]" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase tracking-wider">
                    <span className="bg-white px-3 text-[#525866] font-medium">
                      {mode === 'signin' ? 'Or Sign In with Gmail + OTP' : 'Or Create New Account'}
                    </span>
                  </div>
                </div>

                {mode === 'signin' ? (
                  <form onSubmit={handleSignInSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">Gmail / Email</label>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="name@gmail.com"
                        className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {otpLoading ? 'Sending OTP...' : 'Sign In & Send OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Locality Type</label>
                        <select
                          value={locationType}
                          onChange={(e) => setLocationType(e.target.value as 'city' | 'village')}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] bg-white focus:outline-none focus:border-[#D97706]"
                        >
                          <option value="city">City / Urban</option>
                          <option value="village">Village / Rural</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">City / Area</label>
                        <select
                          value={area}
                          onChange={(e) => {
                            const nextArea = e.target.value;
                            setArea(nextArea);
                            setPlace((AREA_PLACES[nextArea] || ['Other'])[0]);
                          }}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] bg-white focus:outline-none focus:border-[#D97706]"
                        >
                          {SERVICE_AREAS.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Place in {area}</label>
                        <select
                          value={place}
                          onChange={(e) => setPlace(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] bg-white focus:outline-none focus:border-[#D97706]"
                        >
                          {(AREA_PLACES[area] || ['Other']).map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {place === 'Other' && (
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Specify Village / Street</label>
                        <input
                          type="text"
                          required
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder={`Enter place in ${area}`}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">Gmail / Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@gmail.com"
                        className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">Password</label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={otpLoading}
                      className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {otpLoading ? 'Sending OTP...' : 'Sign Up & Send OTP'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>

          <div className="mt-6 text-center text-xs text-[#525866] flex justify-center gap-4">
            <Link href="/auth/dept-login" className="hover:text-[#111827] font-medium">
              Department Login
            </Link>
            <span>•</span>
            <Link href="/auth/admin-login" className="hover:text-[#111827] font-medium">
              Admin Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
