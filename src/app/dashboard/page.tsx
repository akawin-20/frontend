'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Plus } from 'lucide-react';
import { DashboardSkeleton } from '@/components/Skeletons';
import { AppShell } from '@/components/AppShell';
import { PriorityBadge, SummaryStatusBadge } from '@/components/StatusBadge';
import { api, formatBaht, formatDateThai, USE_MOCK } from '@/lib/api';
import { getUserProfile } from '@/lib/supabase';
import type { DashboardResponse } from '@/lib/types';

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string>('');
  const [todayLabel, setTodayLabel] = useState<string>('');

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setTodayLabel(
        new Date().toLocaleDateString('th-TH', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      );
    });
    if (!USE_MOCK) {
      getUserProfile()
        .then((p) => {
          if (active && p) setDisplayName(p.displayName);
        })
        .catch(() => {});
    }
    api
      .getDashboard()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'เชื่อมต่อ Backend ไม่สำเร็จ');
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleNewSummary() {
    const created = await api.createSummary();
    router.push(`/summaries/${created.id}`);
  }

  return (
    <AppShell>
      {error ? (
        <div className="bg-white border border-red-200 rounded-xl p-6 text-center space-y-3 animate-fade-up">
          <div className="text-base font-semibold text-red-600">โหลดข้อมูลไม่สำเร็จ</div>
          <p className="text-sm text-slate-500">{error}</p>
          <p className="text-xs text-slate-400">
            ตรวจสอบว่า Backend รันอยู่ที่ <code className="bg-slate-100 px-1.5 py-0.5 rounded">http://localhost:8000</code> และเข้าเว็บผ่าน <code className="bg-slate-100 px-1.5 py-0.5 rounded">http://localhost:3000</code>
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-brand text-white text-xs font-medium btn-press cursor-pointer"
            >
              ลองใหม่
            </button>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
            >
              ไปหน้า Login
            </Link>
          </div>
        </div>
      ) : !data ? (
        <DashboardSkeleton />
      ) : (
      <div className="space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">
              สวัสดี{displayName ? `, ${displayName}` : USE_MOCK ? ', ผู้ใช้ทดลอง' : ''}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {todayLabel ? `${todayLabel} • ` : ''}ภาพรวมทั้งหมดอัปเดตแบบเรียลไทม์
            </p>
          </div>
          <button
            onClick={handleNewSummary}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-brand hover:bg-blue-700 text-white text-sm font-medium btn-press cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            สร้างใบสรุป
          </button>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-subtle rounded-xl p-5 card-hover">
            <div className="text-xs font-medium text-slate-500">งานด่วนวันนี้</div>
            <div className="text-3xl font-bold mt-1.5 tabular">
              {data ? `${data.urgent_tasks_count} งาน` : '—'}
            </div>
            <div className="text-xs font-medium text-amber-600 mt-1.5">ครบกำหนดภายใน 48 ชม.</div>
          </div>

          <div className="bg-white border border-subtle rounded-xl p-5 card-hover">
            <div className="text-xs font-medium text-slate-500">รอลูกค้ายืนยัน</div>
            <div className="text-3xl font-bold mt-1.5 tabular">
              {data ? `${data.pending_deals_count} ดีล` : '—'}
            </div>
            <div className="text-xs font-medium text-brand mt-1.5 tabular">
              {data ? `มูลค่ารวม ${formatBaht(data.pending_deals_amount)}` : 'กำลังโหลด...'}
            </div>
          </div>

          <div className="bg-white border border-subtle rounded-xl p-5 card-hover">
            <div className="text-xs font-medium text-slate-500">รายรับเดือนนี้</div>
            <div className="text-3xl font-bold mt-1.5 tabular">
              {data ? formatBaht(data.monthly_income) : '—'}
            </div>
            <div className="text-xs font-medium text-green-600 mt-1.5">
              +{data?.income_change_pct ?? 0}% จากเดือนก่อน
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-3.5">
            <h2 className="text-base font-semibold">ดีลที่ต้องติดตาม (ล่าสุด)</h2>
            <div className="space-y-2.5">
              {data?.recent_summaries.map((s) => (
                <Link
                  key={s.id}
                  href={`/summaries/${s.id}`}
                  className="flex items-center justify-between gap-3 bg-canvas hover:bg-blue-50/40 border border-subtle rounded-xl p-3.5 card-hover"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {s.title} • {s.client_name || 'ยังไม่ระบุลูกค้า'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular">
                      {formatBaht(s.total_amount)} • กำหนดส่ง {formatDateThai(s.due_date)}
                    </div>
                  </div>
                  <SummaryStatusBadge status={s.status} />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white border border-subtle rounded-xl p-5 space-y-3.5">
            <h2 className="text-base font-semibold">งานถัดไป (Auto-Planner)</h2>
            <div className="space-y-2.5">
              {data?.upcoming_tasks.map((t) => (
                <div key={t.id} className="bg-canvas border border-subtle rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={t.priority} />
                    <span className="text-xs text-slate-500">{formatDateThai(t.day_slot)}</span>
                  </div>
                  <div className="text-sm font-medium">{t.title}</div>
                </div>
              ))}
            </div>
            <Link
              href="/planner"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline pt-1"
            >
              ดูปฏิทินทั้งหมด
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
      )}
    </AppShell>
  );
}
