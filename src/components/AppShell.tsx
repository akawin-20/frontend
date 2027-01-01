'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, CalendarDays, FileText, LayoutDashboard, LogOut, Plus, Settings } from 'lucide-react';
import { api, getAccessToken, USE_MOCK } from '@/lib/api';
import { getSupabase, getUserProfile, setAccessToken, type UserProfile } from '@/lib/supabase';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/summaries/12', match: '/summaries', label: 'ใบสรุป & แชท', icon: FileText },
  { href: '/planner', label: 'Auto-Planner', icon: CalendarDays },
  { href: '/analytics', label: 'วิเคราะห์การเงิน', icon: BarChart3 },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.match || item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition ${
              active ? 'bg-blue-50 text-brand font-semibold' : 'text-muted hover:bg-slate-50'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNavLinks() {
  const pathname = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-subtle flex items-center justify-around py-2 px-1 z-40">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.match || item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] ${
              active ? 'text-brand font-semibold' : 'text-slate-500'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label.split(' ')[0]}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!USE_MOCK && !getAccessToken()) {
      router.replace('/login');
      return;
    }
    if (!USE_MOCK) {
      getUserProfile().then(setProfile).catch(() => {});
    }
  }, [router]);

  async function handleCreateSummary() {
    const created = await api.createSummary();
    router.push(`/summaries/${created.id}`);
  }

  async function handleSignOut() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut().catch(() => {});
    setAccessToken(null);
    router.push('/login');
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 bg-white border-r border-subtle p-5 gap-5 shrink-0 sticky top-0 h-screen">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand text-white font-bold flex items-center justify-center text-sm">
            A
          </div>
          <span className="font-bold text-base tracking-tight">AutoWork</span>
        </Link>

        <button
          onClick={handleCreateSummary}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-brand hover:bg-blue-700 text-white text-sm font-medium py-2.5 px-3 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          สร้างใบสรุปใหม่
        </button>

        <Suspense fallback={<div className="h-36" />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="mt-auto pt-4 border-t border-subtle space-y-2 text-xs">
          {USE_MOCK && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-amber-800">
              Mock Mode • พร้อมสลับเป็น API จริง
            </div>
          )}
          <Link
            href="/settings"
            className="flex items-center gap-1.5 text-slate-500 hover:text-ink hover:bg-slate-50 px-1.5 py-1.5 rounded-lg transition"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>ตั้งค่าบัญชี / PDPA</span>
          </Link>
          <div className="flex items-center justify-between px-1.5 pt-0.5 gap-2">
            <div className="min-w-0">
              <div className="font-medium text-ink truncate">
                {profile?.displayName || (USE_MOCK ? 'ผู้ใช้ทดลอง (Mock)' : 'กำลังโหลด...')}
              </div>
              {profile?.businessName ? (
                <div className="text-[11px] text-slate-400 truncate">{profile.businessName}</div>
              ) : null}
            </div>
            <button
              onClick={handleSignOut}
              title="ออกจากระบบ"
              className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600 transition cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-20 md:pb-10">
        <div className="p-4 md:p-8 max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <Suspense fallback={null}>
        <MobileNavLinks />
      </Suspense>
    </div>
  );
}
