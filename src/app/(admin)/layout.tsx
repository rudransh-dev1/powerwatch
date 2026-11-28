'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Zap,
  LayoutDashboard,
  AlertTriangle,
  List,
  Building2,
  Users,
  Gift,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { fetchAllComplaints } from '@/lib/supabase/db';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Escalated Cases', href: '/admin/escalated', icon: AlertTriangle, isEscalated: true },
  { label: 'All Complaints', href: '/admin/complaints', icon: List },
  { label: 'Departments', href: '/admin/departments', icon: Building2 },
  { label: 'Citizens / Users', href: '/admin/users', icon: Users },
  { label: 'Rewards', href: '/admin/rewards', icon: Gift },
  { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
] as const;

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [escalatedCount, setEscalatedCount] = useState(0);

  useEffect(() => {
    const hasAuth = document.cookie.split(';').some((c) => c.trim().startsWith('powerwatch_admin='));
    if (!hasAuth) {
      router.replace('/auth/admin-login');
    } else {
      setAuthenticated(true);
      fetchAllComplaints().then((list) => {
        setEscalatedCount(list.filter((c) => c.status === 'escalated').length);
      });
    }
  }, [router, pathname]);

  function handleLogout() {
    document.cookie = 'powerwatch_admin=; path=/; max-age=0';
    router.replace('/auth/admin-login');
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#242933] border-t-[#F59E0B] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F3F4F6] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-[#14171C] border-r border-[#242933] flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#242933]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F59E0B] flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#0B0D10]" strokeWidth={2.25} />
            </div>
            <div>
              <span className="text-[#F3F4F6] font-bold text-sm tracking-tight">PowerWatch</span>
              <span className="block text-[10px] text-[#8B949E] font-medium tracking-widest uppercase -mt-0.5">
                HQ Control
              </span>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#8B949E]">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#0B0D10] text-[#F3F4F6] border border-[#242933]'
                    : 'text-[#8B949E] hover:bg-[#0B0D10]/60 hover:text-[#F3F4F6]'
                )}
              >
                <Icon
                  className={cn('w-4 h-4', isActive ? 'text-[#F59E0B]' : 'text-[#8B949E]')}
                  strokeWidth={1.75}
                />
                <span className="flex-1">{item.label}</span>
                {'isEscalated' in item && item.isEscalated && escalatedCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-mono tabular-nums font-semibold bg-[#DC2626]/20 text-[#DC2626] rounded-full">
                    {escalatedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#242933]">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-[#F59E0B] flex items-center justify-center text-[#0B0D10] font-bold text-xs">
              R
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#F3F4F6] truncate">Rudransh</p>
              <p className="text-xs text-[#8B949E]">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#14171C] border-b border-[#242933] flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-[#8B949E] hover:text-[#F3F4F6]"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          </button>

          <div className="flex items-center gap-2.5">
            <h1 className="text-sm font-bold text-[#F3F4F6] hidden sm:block">PowerWatch HQ</h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-medium bg-[#0B0D10] border border-[#242933] text-[#8B949E] rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
              Admin
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#8B949E] hover:text-[#F3F4F6] border border-[#242933] rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
            Logout
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0D10] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#242933] border-t-[#F59E0B] rounded-full animate-spin" />
        </div>
      }
    >
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
