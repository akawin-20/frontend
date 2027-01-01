'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, Eye, EyeOff, Lock, MessageCircle } from 'lucide-react';
import { ClientPortalSkeleton } from '@/components/Skeletons';
import { SummaryStatusBadge } from '@/components/StatusBadge';
import { ApiError, api, formatBaht, formatDateThai } from '@/lib/api';
import type { ClientSummary } from '@/lib/types';

function PublicClientPortalContent() {
  const { token } = useParams<{ token: string }>();
  const [summary, setSummary] = useState<ClientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needPassword, setNeedPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chatText, setChatText] = useState('');
  const [showApprove, setShowApprove] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showRevision, setShowRevision] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');

  const loadSummary = useCallback(
    async (pw?: string) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await api.getPublicSummary(token, pw);
        setSummary(res);
        setNeedPassword(false);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401 && err.code === 'PASSWORD_REQUIRED') {
          setNeedPassword(true);
          if (pw) setErrorMsg('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่');
        } else if (err instanceof ApiError && err.status === 410) {
          setErrorMsg('ลิงก์นี้หมดอายุแล้ว');
        } else if (err instanceof ApiError && err.status === 429) {
          setErrorMsg('ลองรหัสผ่านบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่');
        } else {
          setSummary(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadSummary();
    });
    return () => {
      active = false;
    };
  }, [loadSummary]);

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) return;
    await loadSummary(password.trim());
  }

  async function handleChat(e: React.FormEvent) {
    e.preventDefault();
    if (!summary || !chatText.trim()) return;
    const msg = await api.sendClientMessage(token, chatText.trim(), password || undefined);
    setSummary({ ...summary, messages: [...(summary.messages || []), msg] });
    setChatText('');
  }

  async function handleApprove() {
    if (!summary || !agreed) return;
    await api.approvePublicSummary(token, password || undefined);
    await loadSummary(password || undefined);
    setShowApprove(false);
  }

  async function handleRevision() {
    if (!summary) return;
    await api.requestRevision(token, revisionNote.trim(), password || undefined);
    await loadSummary(password || undefined);
    setRevisionNote('');
    setShowRevision(false);
  }

  if (loading) {
    return <ClientPortalSkeleton />;
  }

  if (needPassword) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <form onSubmit={handlePasswordSubmit} className="bg-white border border-subtle rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-brand flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">ใบสรุปงานนี้ตั้งรหัสผ่านไว้</h1>
            <p className="text-xs text-slate-500 mt-1">กรุณากรอกรหัสผ่านที่ได้รับจากผู้ส่งลิงก์ (ส่งผ่าน Header ปลอดภัย)</p>
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="กรอกรหัสผ่าน..."
              className="w-full border border-slate-300 rounded-lg pl-3 pr-10 py-2 text-sm bg-canvas"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-ink transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errorMsg && <div className="text-xs text-red-600">{errorMsg}</div>}
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brand hover:bg-blue-700 text-white text-sm font-medium cursor-pointer">
            เปิดดูใบสรุปงาน
          </button>
        </form>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="text-lg font-semibold">{errorMsg || 'ลิงก์หมดอายุ ถูกยกเลิก หรือยังเป็นฉบับร่าง'}</div>
        <p className="text-sm text-slate-500">กรุณาติดต่อผู้ส่งลิงก์เพื่อขอลิงก์ใบสรุปงานฉบับใหม่</p>
        <Link href="/dashboard" className="text-sm font-medium text-brand hover:underline">
          กลับไปหน้าหลัก
        </Link>
      </div>
    );
  }

  const messages = summary.messages || [];

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center">
      {/* Clean Client Header (No sidebar / No login required) */}
      <header className="w-full bg-white border-b border-subtle sticky top-0 z-20">
        <div className="max-w-lg mx-auto px-5 py-3.5 flex items-center justify-between">
          <span className="font-bold text-sm">Studio A</span>
          <SummaryStatusBadge status={summary.status} />
        </div>
      </header>

      <div className="w-full max-w-lg p-4 pb-28 space-y-4 animate-fade-up">
        {summary.status === 'approved' && (
          <div className="flex items-start gap-2 bg-green-50 border border-green-200 text-green-800 rounded-xl p-3.5 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>คุณยืนยันอนุมัติงานเรียบร้อยแล้ว ระบบส่งงานเข้า Auto-Planner และยอดรอเก็บให้อัตโนมัติ</span>
          </div>
        )}

        {summary.status === 'revision' && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 text-sm font-medium">
            ส่งคำขอปรับแก้เรียบร้อยแล้ว รอเจ้าของงานอัปเดตรายละเอียด
          </div>
        )}

        {/* Summary Card */}
        <section className="bg-white border border-subtle rounded-xl p-5 space-y-4">
          <div>
            <div className="text-xs font-medium text-brand">ใบสรุปงาน</div>
            <h1 className="text-xl font-semibold mt-0.5">{summary.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              สำหรับ: {summary.client_name} • กำหนดส่ง: {formatDateThai(summary.due_date)}
            </p>
          </div>

          <hr className="border-subtle" />

          <div>
            <div className="text-xs font-semibold mb-1.5">ขอบเขตงาน (Scope)</div>
            <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{summary.scope}</div>
          </div>

          <div className="bg-canvas border border-subtle rounded-xl p-4 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">ยอดรวมสุทธิ</span>
            <span className="text-2xl font-bold tabular">{formatBaht(summary.total_amount)}</span>
          </div>

          <div className="text-xs text-slate-500">เงื่อนไข: {summary.terms}</div>
        </section>

        {/* Client Chat */}
        <section className="bg-white border border-subtle rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <MessageCircle className="w-4 h-4 text-slate-500" />
            แชท / สอบถามเพิ่มเติม
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="text-xs text-slate-400 text-center py-4">หากมีคำถามสามารถพิมพ์ส่งได้ทันที</div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg p-2.5 text-xs leading-relaxed ${
                    m.sender === 'owner' ? 'bg-blue-50' : 'bg-slate-100'
                  }`}
                >
                  <span className={`font-medium ${m.sender === 'owner' ? 'text-brand' : 'text-slate-600'}`}>
                    {m.sender === 'owner' ? 'Studio A' : 'คุณ'}:{' '}
                  </span>
                  <span>{m.message}</span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleChat} className="flex gap-2">
            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="พิมพ์ข้อความ..."
              className="flex-1 min-w-0 border border-slate-300 rounded-lg px-3 py-2 text-xs bg-canvas"
            />
            <button type="submit" className="px-3 py-2 text-xs font-semibold text-brand cursor-pointer">
              ส่ง
            </button>
          </form>
        </section>
      </div>

      {/* Sticky Bottom Action Bar */}
      {summary.status !== 'approved' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-subtle p-3.5 z-30">
          <div className="max-w-lg mx-auto flex gap-2.5">
            <button
              onClick={() => setShowRevision(true)}
              className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              ขอปรับแก้
            </button>
            <button
              onClick={() => {
                setAgreed(false);
                setShowApprove(true);
              }}
              className="flex-1 py-2.5 rounded-lg bg-brand hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
            >
              ✓ ยืนยันอนุมัติงาน
            </button>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {showApprove && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-pop">
            <h3 className="text-lg font-semibold">ยืนยันอนุมัติใบสรุปงาน</h3>
            <div className="bg-canvas border border-subtle rounded-xl p-4 text-sm space-y-1">
              <div className="font-semibold">{summary.title}</div>
              <div className="text-slate-600">กำหนดส่ง: {formatDateThai(summary.due_date)}</div>
              <div className="text-xl font-bold tabular">{formatBaht(summary.total_amount)}</div>
            </div>
            <label className="flex items-start gap-2 text-sm text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 accent-brand"
              />
              <span>ฉันได้ตรวจสอบขอบเขตงาน ราคา และกำหนดส่งเรียบร้อยแล้ว</span>
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setShowApprove(false)}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                disabled={!agreed}
                onClick={handleApprove}
                className="flex-1 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-40 text-white text-sm font-medium cursor-pointer"
              >
                ยืนยันอนุมัติ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revision Modal */}
      {showRevision && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl animate-pop">
            <h3 className="text-lg font-semibold">ขอปรับแก้รายละเอียดงาน</h3>
            <textarea
              rows={3}
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              placeholder="ระบุสิ่งที่ต้องการให้ปรับแก้..."
              className="w-full border border-slate-300 rounded-lg p-3 text-sm"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowRevision(false)}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleRevision}
                className="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium cursor-pointer"
              >
                ส่งคำขอปรับแก้
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PublicClientPortalPage() {
  return (
    <Suspense fallback={<ClientPortalSkeleton />}>
      <PublicClientPortalContent />
    </Suspense>
  );
}
