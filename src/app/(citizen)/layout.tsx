'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Zap,
  LayoutDashboard,
  PlusCircle,
  Clock,
  Award,
  Trophy,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getCurrentCitizenProfile } from '@/lib/local-store';
import type { User } from '@supabase/supabase-js';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/citizen/dashboard', icon: LayoutDashboard },
  { label: 'Report', href: '/citizen/report', icon: PlusCircle },
  { label: 'History', href: '/citizen/history', icon: Clock },
  { label: 'Rewards', href: '/citizen/rewards', icon: Award },
  { label: 'Leaderboard', href: '/citizen/leaderboard', icon: Trophy },
];

function CitizenLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [profileName, setProfileName] = useState<string | null>(null);

  useEffect(() => {
    const citizenCookie = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('powerwatch_citizen='));

    if (citizenCookie) {
      const emailVal = decodeURIComponent(citizenCookie.split('=')[1] || '');
      const localProfile = getCurrentCitizenProfile();
      setOtpEmail(emailVal || localProfile?.email || 'citizen@gmail.com');
      setProfileName(localProfile?.name || null);
      setLoading(false);
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl || supabaseUrl.includes('your-project-id')) {
      router.push('/auth/citizen-login');
      return;
    }

    const supabase = createClient();
    const getUser = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        router.push('/auth/citizen-login');
        return;
      }
      setUser(currentUser);
      setLoading(false);
    };
    getUser();
  }, [router]);

  const handleSignOut = async () => {
    document.cookie = 'powerwatch_citizen=; path=/; max-age=0';
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl && !supabaseUrl.includes('your-project-id')) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/auth/citizen-login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E2E5E9] border-t-[#111827] rounded-full animate-spin" />
      </div>
    );
  }

  const userDisplayName =
    profileName ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    otpEmail?.split('@')[0] ||
    'Citizen';

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-[#E2E5E9] z-40 flex items-center px-4 lg:px-6">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-lg hover:bg-[#F8F9FA] text-[#525866] mr-2 cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>

        <Link href="/citizen/dashboard" className="flex items-center gap-2.5 mr-8">
          <div className="w-8 h-8 bg-[#111827] rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#D97706]" strokeWidth={2} />
          </div>
          <div className="hidden sm:flex items-baseline gap-1.5">
            <span className="font-bold text-[#111827] text-sm tracking-tight">PowerWatch</span>
            <span className="text-[#D97706] text-xs font-semibold">NagrikConnect</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F8F9FA] text-[#111827] border border-[#E2E5E9]'
                    : 'text-[#525866] hover:text-[#111827] hover:bg-[#F8F9FA]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-[#D97706]' : 'text-[#525866]'}`}
                  strokeWidth={1.75}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/citizen/profile"
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#F8F9FA] transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-[#111827] flex items-center justify-center text-white text-xs font-semibold">
              {userDisplayName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden md:block text-sm font-medium text-[#111827] max-w-[140px] truncate">
              {userDisplayName}
            </span>
          </Link>

          <button
            onClick={handleSignOut}
            className="p-2 rounded-lg hover:bg-[#F8F9FA] text-[#525866] hover:text-[#DC2626] transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-[#E2E5E9] z-50 transform transition-transform duration-200 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-[#E2E5E9]">
          <span className="font-bold text-sm text-[#111827]">NagrikConnect</span>
          <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-[#525866]">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#F8F9FA] text-[#111827] border border-[#E2E5E9]' : 'text-[#525866]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#D97706]' : 'text-[#525866]'}`} strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="pt-16 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#E2E5E9] border-t-[#111827] rounded-full animate-spin" />
        </div>
      }
    >
      <CitizenLayoutInner>{children}</CitizenLayoutInner>
    </Suspense>
  );
}
