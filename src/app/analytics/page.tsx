'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Trash2, UploadCloud } from 'lucide-react';
import { AnalyticsSkeleton } from '@/components/Skeletons';
import { AppShell } from '@/components/AppShell';
import { api, formatBaht, formatDateThai } from '@/lib/api';
import type { AnalyticsResponse } from '@/lib/types';

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    try {
      const res = await api.getAnalytics();
      setData(res);
    } catch {
      // handled by auth redirect or UI state
    }
  }

  useEffect(() => {
    let active = true;
    api
      .getAnalytics()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2400);
  }

  async function handleSampleImport() {
    await api.uploadCsvSample();
    await refresh();
    flash('นำเข้าข้อมูลตัวอย่าง orders-feb.csv แล้ว');
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await api.uploadCsvFile(file);
      await refresh();
      flash(`นำเข้าไฟล์ ${file.name} แล้ว`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'นำเข้าไฟล์ไม่สำเร็จ');
    }
  }

  async function handleDeleteFiles() {
    if (!data) return;
    for (const f of data.uploaded_files) {
      await api.deleteUploadedFile(f.id);
    }
    await refresh();
    flash('ลบไฟล์ที่อัปโหลดทั้งหมดเรียบร้อย (PDPA)');
  }

  const maxChart = Math.max(...(data?.monthly.map((b) => Math.max(b.income, b.expense)) || [10000]), 10000);

  return (
    <AppShell>
      {!data ? (
        <AnalyticsSkeleton />
      ) : (
      <div className="space-y-5 animate-fade-up">
        {notice && (
          <div className="fixed top-4 right-4 z-50 bg-ink text-white text-sm px-4 py-2.5 rounded-lg shadow-lg animate-pop">
            {notice}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">วิเคราะห์ยอดขาย & การเงิน</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              รวมยอดจากใบสรุปงานและไฟล์ CSV (คอลัมน์: date,type,amount,description)
            </p>
          </div>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand hover:bg-blue-700 text-white text-xs font-medium btn-press cursor-pointer">
            <UploadCloud className="w-4 h-4" />
            นำเข้า CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-subtle rounded-xl p-4 card-hover">
            <div className="text-xs font-medium text-slate-500">รายรับรวม</div>
            <div className="text-2xl font-bold text-green-600 tabular mt-1">
              {data ? formatBaht(data.income) : '—'}
            </div>
          </div>
          <div className="bg-white border border-subtle rounded-xl p-4 card-hover">
            <div className="text-xs font-medium text-slate-500">รอเก็บเงิน</div>
            <div className="text-2xl font-bold text-amber-600 tabular mt-1">
              {data ? formatBaht(data.pending) : '—'}
            </div>
          </div>
          <div className="bg-white border border-subtle rounded-xl p-4 card-hover">
            <div className="text-xs font-medium text-slate-500">รายจ่ายรวม</div>
            <div className="text-2xl font-bold text-red-600 tabular mt-1">
              {data ? formatBaht(data.expense) : '—'}
            </div>
          </div>
          <div className="bg-white border border-subtle rounded-xl p-4 card-hover">
            <div className="text-xs font-medium text-slate-500">กำไรสุทธิ</div>
            <div className="text-2xl font-bold text-brand tabular mt-1">
              {data ? formatBaht(data.profit) : '—'}
            </div>
          </div>
        </div>

        {/* Dropzone Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-blue-900">
              นำเข้าไฟล์ .csv เพื่ออัปเดตยอดอัตโนมัติ
            </div>
            <div className="text-xs text-blue-700 mt-0.5">
              สูงสุด 10 MB • รองรับ UTF-8 และ CP874 • มีปุ่มลบไฟล์ได้ตามหลัก PDPA
            </div>
          </div>
          <button
            onClick={handleSampleImport}
            className="px-3.5 py-2 rounded-lg bg-white border border-blue-200 text-xs font-medium text-brand hover:bg-blue-100 cursor-pointer"
          >
            โหลดข้อมูลตัวอย่างเพิ่ม
          </button>
        </div>

        {/* Chart + AI Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold">รายรับ vs รายจ่าย</h2>
            <div className="h-48 flex items-end justify-around gap-4 pt-4">
              {data?.monthly.map((b) => (
                <div key={b.month} className="flex flex-col items-center gap-2 flex-1">
                  <div className="flex items-end gap-1.5 h-36">
                    <div
                      title={`รายรับ ${formatBaht(b.income)}`}
                      className="w-6 rounded-t bg-brand transition-all"
                      style={{ height: `${Math.max(8, Math.round((b.income / maxChart) * 100))}%` }}
                    />
                    <div
                      title={`รายจ่าย ${formatBaht(b.expense)}`}
                      className="w-6 rounded-t bg-slate-300 transition-all"
                      style={{ height: `${Math.max(8, Math.round((b.expense / maxChart) * 100))}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">{b.month}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-subtle rounded-xl p-5 space-y-3">
            <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 text-brand">
              <Sparkles className="w-3.5 h-3.5" />
              สรุปอัตโนมัติ (ภาษาไทย)
            </span>
            <p className="text-sm text-slate-700 leading-relaxed">{data?.ai_summary || 'กำลังวิเคราะห์...'}</p>
            <div className="text-xs text-slate-500 pt-2 border-t border-subtle">
              ไฟล์ที่อัปโหลด: {data?.uploaded_files.length ? data.uploaded_files.map((f) => f.filename).join(', ') : 'ไม่มีไฟล์'}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white border border-subtle rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">รายการล่าสุด (ใบสรุป + ไฟล์นำเข้า)</h2>
            {data?.uploaded_files.length ? (
              <button
                onClick={handleDeleteFiles}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                ลบไฟล์ที่อัปโหลด
              </button>
            ) : null}
          </div>

          <div className="space-y-2">
            {data?.transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3 bg-canvas rounded-lg px-3.5 py-2.5 text-sm">
                <div className="min-w-0">
                  <span className="font-medium">{tx.description}</span>
                  <span className="text-xs text-slate-400 ml-2">{formatDateThai(tx.date)}</span>
                </div>
                <span
                  className={`font-semibold tabular shrink-0 ${
                    tx.type === 'income'
                      ? 'text-green-600'
                      : tx.type === 'expense'
                      ? 'text-red-600'
                      : 'text-amber-600'
                  }`}
                >
                  {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                  {formatBaht(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </AppShell>
  );
}
