'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, Upload, Clock, AlertCircle, ShieldCheck } from 'lucide-react';
import {
  SERVICE_AREAS,
  UTILITY_BOARDS,
  getDeptAccounts,
  saveDeptAccounts,
  type DeptAccount,
} from '@/lib/local-store';
import {
  fetchDeptByEmail,
  insertDeptAccount,
} from '@/lib/supabase/db';

export default function DeptLoginPage() {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');

  // Sign In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Registration & ID verification state
  const [fullName, setFullName] = useState('');
  const [departmentName, setDepartmentName] = useState<string>(UTILITY_BOARDS[0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [area, setArea] = useState<string>(SERVICE_AREAS[0]);
  const [zone, setZone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingNotice, setPendingNotice] = useState<{
    departmentName: string;
    area: string;
    email: string;
    certificateName: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Certificate / ID file must be under 5 MB.');
      return;
    }
    setError(null);
    setCertificateFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setCertificatePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const dbMatch = await fetchDeptByEmail(email.trim());
    const localMatch = getDeptAccounts().find(
      (a) => a.email.toLowerCase() === email.trim().toLowerCase()
    );
    const match = dbMatch || localMatch;

    if (!match) {
      setError('No department account found for this email. Please register & upload your ID certificate first.');
      setLoading(false);
      return;
    }
    if (match.password && match.password !== password) {
      setError('Incorrect password.');
      setLoading(false);
      return;
    }
    if (match.status === 'pending') {
      setPendingNotice({
        departmentName: match.departmentName,
        area: match.area,
        email: match.email,
        certificateName: match.certificateName,
      });
      setLoading(false);
      return;
    }
    if (match.status === 'rejected') {
      setError('Your verification request was rejected by Admin. Please re-register with a valid ID.');
      setLoading(false);
      return;
    }

    // Cache locally for layout header display
    const existing = getDeptAccounts().filter((a) => a.email.toLowerCase() !== match.email.toLowerCase());
    saveDeptAccounts([match, ...existing]);

    document.cookie = `powerwatch_dept=${encodeURIComponent(match.email)}; path=/; max-age=${60 * 60 * 24}; SameSite=Lax`;
    window.location.href = '/department/dashboard';
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!certificateFile || !certificatePreview) {
      setError('Please upload your Department ID Card or Official Certificate photo for verification.');
      return;
    }

    setLoading(true);

    const finalDeptName =
      departmentName === 'Other' ? customDepartment.trim() || 'Other Utility' : departmentName;

    const newRequest: DeptAccount = {
      id: 'DEPT-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
      fullName: fullName.trim(),
      departmentName: finalDeptName,
      area,
      zone: zone.trim() || area,
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      certificateName: certificateFile.name,
      certificatePreview,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      warningsCount: 0,
    };

    await insertDeptAccount(newRequest);
    const accounts = getDeptAccounts().filter((r) => r.email.toLowerCase() !== newRequest.email);
    saveDeptAccounts([newRequest, ...accounts]);

    setPendingNotice({
      departmentName: newRequest.departmentName,
      area: newRequest.area,
      email: newRequest.email,
      certificateName: newRequest.certificateName,
    });
    setLoading(false);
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
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">GridResponse</h1>
            <p className="text-sm text-[#525866] mt-0.5">Department Operations Portal</p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E5E9] p-7">
            {pendingNotice ? (
              <div className="text-center py-3 space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-[#D97706]/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[#D97706]" strokeWidth={1.75} />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D97706]/10 text-[#D97706] text-xs font-medium mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                    Pending Admin Approval
                  </span>
                  <h2 className="text-lg font-bold tracking-tight text-[#111827]">Verification Submitted</h2>
                  <p className="text-xs text-[#525866] mt-1.5 leading-relaxed">
                    Your ID/certificate (<span className="font-medium text-[#111827]">{pendingNotice.certificateName}</span>) for{' '}
                    <strong>{pendingNotice.departmentName} — {pendingNotice.area}</strong> is awaiting approval from PowerWatch HQ Admin.
                  </p>
                </div>

                <div className="p-3 bg-[#F8F9FA] border border-[#E2E5E9] rounded-lg text-xs text-[#525866] text-left space-y-1">
                  <p><strong className="text-[#111827]">Email:</strong> {pendingNotice.email}</p>
                  <p><strong className="text-[#111827]">Assigned Area:</strong> {pendingNotice.area}</p>
                  <p><strong className="text-[#111827]">Note:</strong> Once approved by Admin, sign in directly with email &amp; password (no OTP required).</p>
                </div>

                <button
                  type="button"
                  onClick={() => { setPendingNotice(null); setMode('signin'); }}
                  className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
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
                    onClick={() => { setMode('register'); setError(null); }}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      mode === 'register' ? 'bg-white text-[#111827] border border-[#E2E5E9]' : 'text-[#525866]'
                    }`}
                  >
                    Verify &amp; Register
                  </button>
                </div>

                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#DC2626] text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>{error}</span>
                  </div>
                )}

                {mode === 'signin' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-[#111827]">Department Sign In</h2>
                      <p className="text-xs text-[#525866]">Approved staff only • No OTP required</p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">Official Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="officer@bescom.gov.in"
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

                    <div className="p-3 bg-[#F8F9FA] border border-[#E2E5E9] rounded-lg flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.75} />
                      <p className="text-xs text-[#525866]">
                        New officer? Use <strong>Verify &amp; Register</strong> to upload your ID certificate for Admin approval.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-3">
                    <div>
                      <h2 className="text-base font-bold text-[#111827]">Department Verification</h2>
                      <p className="text-xs text-[#525866]">Upload ID / Certificate for PowerWatch HQ approval</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Officer Name</label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Utility / Board</label>
                        <select
                          value={departmentName}
                          onChange={(e) => setDepartmentName(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] bg-white focus:outline-none focus:border-[#D97706]"
                        >
                          {UTILITY_BOARDS.map((b) => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {departmentName === 'Other' && (
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Specify Board Name</label>
                        <input
                          type="text"
                          required
                          value={customDepartment}
                          onChange={(e) => setCustomDepartment(e.target.value)}
                          placeholder="Electricity board name"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Service Area</label>
                        <select
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] bg-white focus:outline-none focus:border-[#D97706]"
                        >
                          {SERVICE_AREAS.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Zone / Sub-station</label>
                        <input
                          type="text"
                          required
                          value={zone}
                          onChange={(e) => setZone(e.target.value)}
                          placeholder="e.g., South Division"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Official Email</label>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="officer@board.gov.in"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111827] mb-1">Password</label>
                        <input
                          type="password"
                          required
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 text-sm border border-[#E2E5E9] rounded-lg text-[#111827] focus:outline-none focus:border-[#D97706]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#111827] mb-1">
                        Photo ID / Department Certificate *
                      </label>
                      <label className="flex flex-col items-center justify-center w-full border border-dashed border-[#CBD5E1] rounded-lg p-3.5 bg-[#F8F9FA] hover:bg-gray-100 cursor-pointer transition-colors">
                        {certificatePreview ? (
                          <div className="text-center space-y-1.5">
                            <img src={certificatePreview} alt="ID preview" className="mx-auto max-h-24 rounded border border-[#E2E5E9]" />
                            <p className="text-xs text-[#111827] font-medium truncate">{certificateFile?.name}</p>
                          </div>
                        ) : (
                          <div className="text-center space-y-1">
                            <Upload className="mx-auto w-5 h-5 text-[#525866]" strokeWidth={1.75} />
                            <p className="text-xs font-medium text-[#111827]">Upload ID Card or Certificate</p>
                            <p className="text-[11px] text-[#525866]">PNG, JPG up to 5MB</p>
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg cursor-pointer"
                    >
                      {loading ? 'Submitting...' : 'Submit for Admin Approval'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
