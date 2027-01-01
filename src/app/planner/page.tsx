'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Link2, Plus, Zap } from 'lucide-react';
import { PlannerSkeleton } from '@/components/Skeletons';
import { AppShell } from '@/components/AppShell';
import { PriorityBadge } from '@/components/StatusBadge';
import { api, formatDateThai, nextTaskStatus } from '@/lib/api';
import type { PlannerTask } from '@/lib/types';

const KANBAN_COLS = [
  { id: 'todo' as const, label: 'รอดำเนินการ' },
  { id: 'doing' as const, label: 'กำลังทำ' },
  { id: 'done' as const, label: 'เสร็จแล้ว' },
];

export default function PlannerPage() {
  const [tasks, setTasks] = useState<PlannerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'calendar' | 'kanban'>('calendar');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api.listTasks().then((res) => {
      setTasks(res);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2400);
  }

  async function handleAddUrgent() {
    const updated = await api.createTask('งานด่วน: แก้ไฟล์ลูกค้า VIP', '2027-01-06', 'urgent');
    setTasks(updated);
    flash('แทรกงานด่วนในวันที่ 6 ม.ค. แล้ว');
  }

  async function handleAutoReschedule() {
    const updated = await api.autoReschedule();
    setTasks(updated);
    flash('⚡ จัดลำดับตารางใหม่ตามความด่วนเรียบร้อย');
  }

  async function handleCycleStatus(task: PlannerTask) {
    const updated = await api.updateTask(task.id, { status: nextTaskStatus(task.status) });
    setTasks(updated);
  }

  function renderCard(t: PlannerTask) {
    return (
      <div key={t.id} className="bg-canvas border border-subtle rounded-xl p-3 space-y-2 card-hover animate-fade-up">
        <div className="flex items-center justify-between gap-2">
          <PriorityBadge priority={t.priority} />
          <span className="text-[11px] text-slate-500">{formatDateThai(t.day_slot)}</span>
        </div>
        <div className="text-sm font-medium leading-snug">{t.title}</div>
        <div className="flex items-center justify-between pt-1">
          {t.summary_id ? (
            <Link
              href={`/summaries/${t.summary_id}`}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:underline"
            >
              <Link2 className="w-3 h-3" />
              สรุป #{t.summary_id}
            </Link>
          ) : (
            <span className="text-[11px] text-slate-400">เพิ่มเอง</span>
          )}
          <button
            onClick={() => handleCycleStatus(t)}
            className="text-[11px] font-medium text-slate-500 hover:text-ink cursor-pointer"
          >
            เลื่อนสถานะ →
          </button>
        </div>
      </div>
    );
  }

  const uniqueDays = Array.from(new Set(tasks.map((t) => t.day_slot || 'unscheduled'))).sort();
  const displayDays = uniqueDays.length ? uniqueDays : ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'];

  return (
    <AppShell>
      {loading ? (
        <PlannerSkeleton />
      ) : (
      <div className="space-y-5 animate-fade-up">
        {notice && (
          <div className="fixed top-4 right-4 z-50 bg-ink text-white text-sm px-4 py-2.5 rounded-lg shadow-lg animate-pop">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">Auto-Planner</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              เชื่อมอัตโนมัติจากใบสรุปที่ลูกค้าอนุมัติแล้ว
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleAddUrgent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium hover:bg-slate-50 btn-press cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              เพิ่มงานด่วน
            </button>
            <button
              onClick={handleAutoReschedule}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand hover:bg-blue-700 text-white text-xs font-medium btn-press cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              จัดตารางใหม่อัตโนมัติ
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView('calendar')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer ${
              view === 'calendar' ? 'bg-blue-50 text-brand' : 'bg-slate-100 text-muted'
            }`}
          >
            ปฏิทินรายสัปดาห์
          </button>
          <button
            onClick={() => setView('kanban')}
            className={`text-xs font-medium px-3 py-1.5 rounded-full cursor-pointer ${
              view === 'kanban' ? 'bg-blue-50 text-brand' : 'bg-slate-100 text-muted'
            }`}
          >
            บอร์ด Kanban
          </button>
        </div>

        {view === 'calendar' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayDays.map((day) => {
              const list = tasks.filter((t) => (t.day_slot || 'unscheduled') === day);
              return (
                <div key={day} className="bg-white border border-subtle rounded-xl p-3.5 space-y-2.5 min-h-[340px]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{day === 'unscheduled' ? 'ยังไม่กำหนดวัน' : formatDateThai(day)}</span>
                    <span className="text-xs text-slate-400">{list.length} งาน</span>
                  </div>
                  {list.length ? (
                    list.map(renderCard)
                  ) : (
                    <div className="border border-dashed border-subtle rounded-xl p-6 text-center text-xs text-slate-400">
                      วันว่าง • วางงานได้
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {KANBAN_COLS.map((col) => {
              const list = tasks.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className="bg-white border border-subtle rounded-xl p-4 space-y-2.5 min-h-[340px]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{col.label}</span>
                    <span className="text-xs text-slate-400">{list.length}</span>
                  </div>
                  {list.map(renderCard)}
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}
    </AppShell>
  );
}
