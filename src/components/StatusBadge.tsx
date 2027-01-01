import type { SummaryStatus, TaskPriority } from '@/lib/types';

const SUMMARY_BADGE: Record<SummaryStatus, { label: string; cls: string }> = {
  draft: { label: 'ฉบับร่าง', cls: 'bg-slate-100 text-slate-600' },
  sent: { label: 'รอลูกค้ายืนยัน', cls: 'bg-amber-50 text-amber-700' },
  approved: { label: 'อนุมัติแล้ว', cls: 'bg-green-50 text-green-700' },
  revision: { label: 'ขอปรับแก้', cls: 'bg-red-50 text-red-700' },
};

const PRIORITY_BADGE: Record<TaskPriority, { label: string; cls: string }> = {
  urgent: { label: 'ด่วน', cls: 'bg-red-50 text-red-700' },
  high: { label: 'สูง', cls: 'bg-red-50 text-red-700' },
  medium: { label: 'กลาง', cls: 'bg-amber-50 text-amber-700' },
  normal: { label: 'ปกติ', cls: 'bg-blue-50 text-blue-700' },
};

export function SummaryStatusBadge({ status }: { status: SummaryStatus }) {
  const meta = SUMMARY_BADGE[status];
  return (
    <span className={`inline-flex items-center shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = PRIORITY_BADGE[priority];
  return (
    <span className={`inline-flex items-center shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.cls}`}>
      {meta.label}
    </span>
  );
}
