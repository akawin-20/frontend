'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Copy, ExternalLink, Lock, Send, Sparkles } from 'lucide-react';
import { SummaryDetailSkeleton } from '@/components/Skeletons';
import { AppShell } from '@/components/AppShell';
import { SummaryStatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import type { ClientSummary, SummaryStatus } from '@/lib/types';

function SummaryDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<ClientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatText, setChatText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api.getSummary(id).then((res) => {
      setSummary(res);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2400);
  }

  async function savePatch(
    patch: Partial<Pick<ClientSummary, 'title' | 'client_name' | 'scope' | 'total_amount' | 'due_date' | 'terms' | 'expires_at'>> & {
      status?: Exclude<SummaryStatus, 'approved'>;
    },
    msg?: string
  ) {
    if (!summary) return;
    try {
      const updated = await api.updateSummary(summary.id, patch);
      setSummary({ ...updated, messages: summary.messages });
      if (msg) flash(msg);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!summary || !chatText.trim()) return;
    const msg = await api.sendOwnerMessage(summary.id, chatText.trim());
    setSummary({ ...summary, messages: [...(summary.messages || []), msg] });
    setChatText('');
  }

  function applyTemplate(type: 'freelance' | 'shop') {
    if (type === 'freelance') {
      savePatch(
        {
          scope: '• ออกแบบ/พัฒนาชิ้นงานตามบรีฟที่ตกลง\n• ส่งมอบไฟล์จริงพร้อมใช้งาน\n• แก้ไขฟรีได้ไม่เกิน 2 รอบ',
          terms: 'มัดจำ 50% เมื่อกดยืนยันงาน และ 50% เมื่อส่งมอบงาน',
        },
        'ใช้ Template ฟรีแลนซ์แล้ว'
      );
    } else {
      savePatch(
        {
          scope: '• สินค้า/บริการแพ็กเกจ A จำนวน 1 ชุด\n• จัดส่งพร้อมแพ็กเกจจิ้งมาตรฐาน\n• รับประกันความเสียหายจากการขนส่ง',
          terms: 'ชำระเต็มจำนวนก่อนจัดส่งภายใน 3 วันทำการ',
        },
        'ใช้ Template ร้านค้าแล้ว'
      );
    }
  }

  function handleCopyLink() {
    if (!summary) return;
    const url = `${window.location.origin}/p/${summary.share_token}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    flash(`คัดลอกลิงก์ /p/${summary.share_token} แล้ว`);
  }

  if (loading) {
    return (
      <AppShell>
        <SummaryDetailSkeleton />
      </AppShell>
    );
  }

  if (!summary) {
    return (
      <AppShell>
        <div className="bg-white border border-subtle rounded-xl p-8 text-center space-y-3">
          <div className="text-lg font-semibold">ไม่พบใบสรุปงานนี้</div>
          <Link href="/dashboard" className="text-sm text-brand hover:underline">
            กลับไปหน้า Dashboard
          </Link>
        </div>
      </AppShell>
    );
  }

  const messages = summary.messages || [];
  const isApproved = summary.status === 'approved';

  return (
    <AppShell>
      <div className="space-y-4 animate-fade-up">
        {notice && (
          <div className="fixed top-4 right-4 z-50 bg-ink text-white text-sm px-4 py-2.5 rounded-lg shadow-lg animate-pop">
            {notice}
          </div>
        )}

        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-ink">
              <ArrowLeft className="w-3.5 h-3.5" />
              กลับไปหน้า Dashboard
            </Link>
            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <h1 className="text-2xl font-semibold">{summary.title}</h1>
              <SummaryStatusBadge status={summary.status} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/p/${summary.share_token}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              พรีวิวหน้าลูกค้า
            </Link>
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand hover:bg-blue-700 text-white text-xs font-medium btn-press cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              คัดลอกลิงก์ /p/{summary.share_token}
            </button>
          </div>
        </div>

        {/* 2 Columns: Editor + Realtime Chat */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-subtle rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                disabled={isApproved}
                onClick={() => applyTemplate('freelance')}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 cursor-pointer"
              >
                Template ฟรีแลนซ์
              </button>
              <button
                disabled={isApproved}
                onClick={() => applyTemplate('shop')}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-50 cursor-pointer"
              >
                Template ร้านค้า
              </button>
              <button
                disabled={isApproved}
                onClick={() =>
                  savePatch(
                    {
                      scope:
                        '• ออกแบบหน้าปกและเลย์เอาต์ 8 หน้า (ขนาด A3 พร้อมพิมพ์)\n• ส่งมอบไฟล์ PDF ความละเอียดสูง และไฟล์ต้นฉบับ\n• แก้ไขฟรีได้ไม่เกิน 2 รอบ',
                    },
                    '✨ AI จัดรูปประโยคใบสรุปให้แล้ว'
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full bg-blue-50 text-brand hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI จัดข้อความ
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">ชื่องาน / โปรเจกต์</label>
                <input
                  disabled={isApproved}
                  value={summary.title}
                  onChange={(e) => savePatch({ title: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">ชื่อลูกค้า</label>
                <input
                  disabled={isApproved}
                  value={summary.client_name}
                  onChange={(e) => savePatch({ client_name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">กำหนดส่งงาน</label>
                  <input
                    type="date"
                    disabled={isApproved}
                    value={summary.due_date || ''}
                    onChange={(e) => savePatch({ due_date: e.target.value || null })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">ยอดรวมสุทธิ (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={isApproved}
                    value={summary.total_amount}
                    onChange={(e) => savePatch({ total_amount: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas tabular disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">ขอบเขตงาน (Scope)</label>
                <textarea
                  rows={4}
                  disabled={isApproved}
                  value={summary.scope}
                  onChange={(e) => savePatch({ scope: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas leading-relaxed disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">เงื่อนไขการชำระ</label>
                <input
                  disabled={isApproved}
                  value={summary.terms}
                  onChange={(e) => savePatch({ terms: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas disabled:opacity-60"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-subtle">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Lock className="w-3.5 h-3.5" />
                {isApproved ? 'อนุมัติแล้ว (ล็อกเนื้อหาอัตโนมัติ)' : 'สถานะ draft จะไม่เปิดให้ลูกค้าเห็นจนกว่าจะกดส่ง'}
              </span>
              {!isApproved && (
                <div className="flex gap-2">
                  <button
                    onClick={() => savePatch({ status: 'draft' }, 'บันทึกฉบับร่างแล้ว')}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    บันทึกฉบับร่าง
                  </button>
                  <button
                    onClick={() => savePatch({ status: 'sent' }, 'ส่งให้ลูกค้าเรียบร้อย (เปิดลิงก์ได้แล้ว)')}
                    className="px-4 py-2 rounded-lg bg-brand hover:bg-blue-700 text-white text-xs font-medium cursor-pointer"
                  >
                    ส่งให้ลูกค้าดู
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Chat Panel */}
          <div className="bg-white border border-subtle rounded-xl p-5 flex flex-col h-[560px]">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <h2 className="text-sm font-semibold">แชทกับลูกค้า</h2>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                Realtime
              </span>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
              {messages.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">ยังไม่มีข้อความ</div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3 text-sm ${
                      m.sender === 'owner' ? 'bg-blue-50 ml-4' : 'bg-slate-100 mr-4'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-medium mb-0.5 ${
                        m.sender === 'owner' ? 'text-brand' : 'text-slate-500'
                      }`}
                    >
                      {m.sender === 'owner' ? 'คุณเอ (เจ้าของงาน)' : summary.client_name || 'ลูกค้า'}
                      {m.created_at ? ` • ${m.created_at}` : ''}
                    </div>
                    <div className="text-ink leading-relaxed break-words">{m.message}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2 pt-3 border-t border-subtle">
              <input
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="พิมพ์ข้อความถึงลูกค้า..."
                className="flex-1 min-w-0 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-brand/30"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-brand hover:bg-blue-700 text-white text-sm font-medium shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                ส่ง
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function SummaryDetailPage() {
  return (
    <Suspense fallback={<AppShell><SummaryDetailSkeleton /></AppShell>}>
      <SummaryDetailContent />
    </Suspense>
  );
}
