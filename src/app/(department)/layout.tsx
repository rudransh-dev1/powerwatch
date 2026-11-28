'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Zap,
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  LogOut,
  Menu,
  X,
  MapPin,
} from 'lucide-react';
import { getCurrentDeptAccount, type DeptAccount } from '@/lib/local-store';

const NAV = [
  { label: 'Dashboard', href: '/department/dashboard', icon: LayoutDashboard },
  { label: 'My Assignments', href: '/department/assignments', icon: ClipboardList },
  { label: 'Analytics', href: '/department/analytics', icon: BarChart3 },
];

function DeptLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dept, setDept] = useState<DeptAccount | null>(null);

  useEffect(() => {
    setDept(getCurrentDeptAccount());
  }, []);

  const handleLogout = () => {
    document.cookie = 'powerwatch_dept=; path=/; max-age=0';
    router.push('/auth/dept-login');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111827]">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-[#E2E5E9] z-40 flex items-center px-4 lg:px-6">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-lg hover:bg-[#F8F9FA] text-[#525866] mr-2 cursor-pointer"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>

        <Link href="/department/dashboard" className="flex items-center gap-2.5 mr-8">
          <div className="w-8 h-8 bg-[#111827] rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-[#D97706]" strokeWidth={2} />
          </div>
          <div className="hidden sm:flex items-baseline gap-1.5">
            <span className="font-bold text-[#111827] text-sm tracking-tight">PowerWatch</span>
            <span className="text-[#D97706] text-xs font-semibold">GridResponse</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 flex-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#F8F9FA] text-[#111827] border border-[#E2E5E9]'
                    : 'text-[#525866] hover:text-[#111827] hover:bg-[#F8F9FA]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#D97706]' : 'text-[#525866]'}`} strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {dept && (
            <div className="hidden md:flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F8F9FA] border border-[#E2E5E9] font-medium text-[#111827]">
                <MapPin className="w-3.5 h-3.5 text-[#D97706]" strokeWidth={1.75} />
                {dept.area}
              </span>
              <span className="font-medium text-[#525866]">
                {dept.fullName} ({dept.departmentName})
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-[#F8F9FA] text-[#525866] hover:text-[#DC2626] transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-[#E2E5E9] z-50 transform transition-transform lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-[#E2E5E9] flex items-center justify-between">
          <span className="font-bold text-sm text-[#111827]">GridResponse</span>
          <button onClick={() => setSidebarOpen(false)} className="p-1 rounded text-[#525866] cursor-pointer">
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                  active ? 'bg-[#F8F9FA] text-[#111827] border border-[#E2E5E9]' : 'text-[#525866]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#D97706]' : 'text-[#525866]'}`} strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="pt-16 min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}

export default function DeptLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#E2E5E9] border-t-[#111827] rounded-full animate-spin" />
        </div>
      }
    >
      <DeptLayoutInner>{children}</DeptLayoutInner>
    </Suspense>
  );
}
