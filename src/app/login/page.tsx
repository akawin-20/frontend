'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { USE_MOCK } from '@/lib/api';
import { getSupabase, isSupabaseConfigured, setAccessToken } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (USE_MOCK || !isSupabaseConfigured) {
      setInfo('ตอนนี้ยังอยู่ใน Mock Mode — ตั้งค่า NEXT_PUBLIC_SUPABASE_URL / ANON_KEY เพื่อล็อกอินจริง');
      setTimeout(() => router.push('/dashboard'), 900);
      return;
    }

    const supabase = getSupabase();
    if (!supabase) return;

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
        if (authErr) throw authErr;
        setAccessToken(data.session?.access_token || null);
        router.push('/dashboard');
      } else {
        const { data, error: authErr } = await supabase.auth.signUp({ email, password });
        if (authErr) throw authErr;
        if (data.session?.access_token) {
          setAccessToken(data.session.access_token);
          router.push('/dashboard');
        } else {
          setInfo('สมัครสมาชิกสำเร็จ! กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ');
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-subtle rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm animate-fade-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand text-white font-bold flex items-center justify-center">
            A
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-tight">AutoWork</h1>
            <p className="text-xs text-slate-500">Workspace อัตโนมัติครบวงจร</p>
          </div>
        </div>

        <div className="flex bg-canvas p-1 rounded-xl border border-subtle">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition cursor-pointer ${
              mode === 'signin' ? 'bg-white text-ink shadow-xs' : 'text-slate-500'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-medium rounded-lg transition cursor-pointer ${
              mode === 'signup' ? 'bg-white text-ink shadow-xs' : 'text-slate-500'
            }`}
          >
            สมัครสมาชิกใหม่
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-muted">อีเมล</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-muted">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full border border-slate-300 rounded-lg pl-3.5 pr-10 py-2.5 text-sm bg-canvas focus:outline-none focus:ring-2 focus:ring-brand/30"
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
          </div>

          {error && <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 animate-pop">{error}</div>}
          {info && <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded-lg p-3 animate-pop">{info}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-brand hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium btn-press cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            {mode === 'signin' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
          </button>
        </form>

        <div className="pt-4 border-t border-subtle flex items-center justify-between text-xs text-slate-500">
          <span>ข้อมูลถูกแยกสิทธิ์ด้วย Supabase RLS</span>
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-brand font-medium hover:underline">
            ไปหน้า Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
