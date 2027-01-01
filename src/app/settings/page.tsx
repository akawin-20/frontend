'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, LogOut, Save, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { USE_MOCK } from '@/lib/api';
import { getSupabase, getUserProfile, setAccessToken, updateUserProfile } from '@/lib/supabase';

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (USE_MOCK) {
      Promise.resolve().then(() => {
        if (!active) return;
        setEmail('demo@autowork.local');
        setDisplayName('ผู้ใช้ทดลอง');
        setBusinessName('Demo Studio');
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }
    getUserProfile()
      .then((p) => {
        if (!active || !p) return;
        setEmail(p.email);
        setDisplayName(p.displayName);
        setBusinessName(p.businessName);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (USE_MOCK) {
      setNotice('บันทึกตัวอย่างเรียบร้อย (Mock Mode)');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(displayName, businessName);
      setNotice('บันทึกข้อมูลบัญชีเรียบร้อยแล้ว — รีเฟรชหน้าเพื่ออัปเดตทุกเมนู');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut().catch(() => {});
    setAccessToken(null);
    router.push('/login');
  }

  return (
    <AppShell>
      <div className="max-w-2xl space-y-6 animate-fade-up">
        <div>
          <h1 className="text-2xl font-semibold">ตั้งค่าบัญชี / PDPA</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            แก้ไขชื่อที่แสดงในระบบ ชื่อร้าน/สตูดิโอ และดูสิทธิ์ข้อมูลส่วนบุคคลของคุณ
          </p>
        </div>

        <form onSubmit={handleSave} className="bg-white border border-subtle rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">ข้อมูลโปรไฟล์</h2>

          {loading ? (
            <div className="space-y-3">
              <div className="skeleton h-10 w-full rounded-lg" />
              <div className="skeleton h-10 w-full rounded-lg" />
              <div className="skeleton h-10 w-full rounded-lg" />
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted">อีเมล (ใช้เข้าสู่ระบบ)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full border border-subtle rounded-lg px-3.5 py-2.5 text-sm bg-slate-100 text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted">ชื่อที่แสดง</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="เช่น คุณบีม, Akawin"
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-muted">ชื่อธุรกิจ / สตูดิโอ (ไม่บังคับ)</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="เช่น Studio Design, ร้านกาแฟ A"
                  className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
            </>
          )}

          {error && <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 animate-pop">{error}</div>}
          {notice && (
            <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg p-3 animate-pop">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium btn-press cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            บันทึกการเปลี่ยนแปลง
          </button>
        </form>

        <div className="bg-white border border-subtle rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold">
            <ShieldCheck className="w-5 h-5 text-brand" />
            <span>ความเป็นส่วนตัว & PDPA</span>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            ข้อมูลใบสรุปงาน แชท ตารางงาน และไฟล์การเงินของคุณถูกแยกสิทธิ์ด้วย Row Level Security (RLS) บน Supabase
            คุณสามารถลบไฟล์ CSV ที่อัปโหลดได้ตลอดเวลาจากหน้า <strong>วิเคราะห์การเงิน</strong>
          </p>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium btn-press cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            ออกจากระบบ
          </button>
        </div>
      </div>
    </AppShell>
  );
}
