export function SkeletonLine({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="กำลังโหลดข้อมูล">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <SkeletonLine className="h-7 w-40" />
          <SkeletonLine className="h-4 w-64" />
        </div>
        <SkeletonLine className="h-10 w-32 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-white border border-subtle rounded-xl p-5 space-y-3">
            <SkeletonLine className="h-3.5 w-24" />
            <SkeletonLine className="h-8 w-28" />
            <SkeletonLine className="h-3 w-36" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-3">
          <SkeletonLine className="h-5 w-44" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between bg-canvas border border-subtle rounded-xl p-3.5">
              <div className="space-y-2 flex-1 pr-4">
                <SkeletonLine className="h-4 w-3/5" />
                <SkeletonLine className="h-3 w-2/5" />
              </div>
              <SkeletonLine className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>

        <div className="bg-white border border-subtle rounded-xl p-5 space-y-3">
          <SkeletonLine className="h-5 w-40" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-canvas border border-subtle rounded-xl p-3 space-y-2">
              <div className="flex gap-2">
                <SkeletonLine className="h-5 w-12 rounded-full" />
                <SkeletonLine className="h-4 w-20" />
              </div>
              <SkeletonLine className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SummaryDetailSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="กำลังโหลดใบสรุปงาน">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <SkeletonLine className="h-3 w-32" />
          <SkeletonLine className="h-7 w-56" />
        </div>
        <div className="flex gap-2">
          <SkeletonLine className="h-9 w-28 rounded-lg" />
          <SkeletonLine className="h-9 w-36 rounded-lg" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-4">
          <div className="flex gap-2">
            <SkeletonLine className="h-7 w-28 rounded-full" />
            <SkeletonLine className="h-7 w-28 rounded-full" />
            <SkeletonLine className="h-7 w-28 rounded-full" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-1.5">
              <SkeletonLine className="h-3 w-24" />
              <SkeletonLine className={i === 2 ? 'h-24 w-full rounded-lg' : 'h-10 w-full rounded-lg'} />
            </div>
          ))}
        </div>
        <div className="bg-white border border-subtle rounded-xl p-5 flex flex-col h-[560px] gap-3">
          <SkeletonLine className="h-5 w-32" />
          <SkeletonLine className="h-16 w-4/5 rounded-xl" />
          <SkeletonLine className="h-16 w-4/5 self-end rounded-xl" />
          <SkeletonLine className="h-12 w-3/4 rounded-xl" />
          <div className="mt-auto flex gap-2">
            <SkeletonLine className="h-10 flex-1 rounded-lg" />
            <SkeletonLine className="h-10 w-16 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClientPortalSkeleton() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center" aria-busy="true" aria-label="กำลังโหลดใบสรุปงาน">
      <div className="w-full bg-white border-b border-subtle">
        <div className="max-w-lg mx-auto px-5 py-3.5 flex items-center justify-between">
          <SkeletonLine className="h-5 w-20" />
          <SkeletonLine className="h-6 w-24 rounded-full" />
        </div>
      </div>
      <div className="w-full max-w-lg p-4 space-y-4">
        <div className="bg-white border border-subtle rounded-xl p-5 space-y-3">
          <SkeletonLine className="h-3 w-16" />
          <SkeletonLine className="h-7 w-2/3" />
          <SkeletonLine className="h-3 w-1/2" />
          <div className="pt-2 space-y-2">
            <SkeletonLine className="h-4 w-full" />
            <SkeletonLine className="h-4 w-5/6" />
            <SkeletonLine className="h-4 w-4/6" />
          </div>
          <SkeletonLine className="h-14 w-full rounded-xl" />
        </div>
        <div className="bg-white border border-subtle rounded-xl p-4 space-y-3">
          <SkeletonLine className="h-4 w-32" />
          <SkeletonLine className="h-10 w-3/4 rounded-lg" />
          <SkeletonLine className="h-10 w-2/3 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function PlannerSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="กำลังโหลดตารางงาน">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <SkeletonLine className="h-7 w-36" />
          <SkeletonLine className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <SkeletonLine className="h-9 w-28 rounded-lg" />
          <SkeletonLine className="h-9 w-40 rounded-lg" />
        </div>
      </div>
      <div className="flex gap-2">
        <SkeletonLine className="h-7 w-32 rounded-full" />
        <SkeletonLine className="h-7 w-24 rounded-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((col) => (
          <div key={col} className="bg-white border border-subtle rounded-xl p-3.5 space-y-3 min-h-[320px]">
            <div className="flex justify-between">
              <SkeletonLine className="h-4 w-20" />
              <SkeletonLine className="h-4 w-10" />
            </div>
            {[0, 1].map((row) => (
              <div key={row} className="bg-canvas border border-subtle rounded-xl p-3 space-y-2">
                <SkeletonLine className="h-5 w-14 rounded-full" />
                <SkeletonLine className="h-4 w-4/5" />
                <SkeletonLine className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="กำลังโหลดข้อมูลการเงิน">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <SkeletonLine className="h-7 w-52" />
          <SkeletonLine className="h-4 w-72" />
        </div>
        <SkeletonLine className="h-9 w-28 rounded-lg" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-white border border-subtle rounded-xl p-4 space-y-2">
            <SkeletonLine className="h-3 w-16" />
            <SkeletonLine className="h-7 w-28" />
          </div>
        ))}
      </div>
      <SkeletonLine className="h-16 w-full rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-4">
          <SkeletonLine className="h-4 w-36" />
          <div className="h-40 flex items-end justify-around gap-4 pt-4">
            {[45, 65, 80, 100].map((h, i) => (
              <div key={i} className="flex items-end gap-1.5 h-full flex-1 justify-center">
                <div className="skeleton w-6 rounded-t" style={{ height: `${h}%` }} />
                <div className="skeleton w-6 rounded-t" style={{ height: `${Math.round(h * 0.45)}%` }} />
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-subtle rounded-xl p-5 space-y-3">
          <SkeletonLine className="h-6 w-36 rounded-full" />
          <SkeletonLine className="h-4 w-full" />
          <SkeletonLine className="h-4 w-5/6" />
          <SkeletonLine className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}
