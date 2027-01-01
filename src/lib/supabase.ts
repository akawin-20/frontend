import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const TOKEN_KEY = 'autowork_access_token';
export const PROFILE_KEY = 'autowork_profile_cache';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    /^https?:\/\//.test(SUPABASE_URL) &&
    !SUPABASE_URL.includes('xxxx')
);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export function setAccessToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(PROFILE_KEY);
  }
}

export interface UserProfile {
  email: string;
  displayName: string;
  businessName: string;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  const user = data?.user;
  if (!user) return null;
  const email = user.email || '';
  const fallbackName = email.split('@')[0] || 'ผู้ใช้';
  const profile: UserProfile = {
    email,
    displayName: (user.user_metadata?.display_name as string) || fallbackName,
    businessName: (user.user_metadata?.business_name as string) || '',
  };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }
  return profile;
}

export async function updateUserProfile(displayName: string, businessName: string): Promise<UserProfile> {
  const sb = getSupabase();
  if (!sb) throw new Error('ยังไม่ได้ตั้งค่า Supabase');
  const { data, error } = await sb.auth.updateUser({
    data: { display_name: displayName.trim(), business_name: businessName.trim() },
  });
  if (error) throw error;
  const email = data.user?.email || '';
  const profile: UserProfile = {
    email,
    displayName: displayName.trim() || email.split('@')[0] || 'ผู้ใช้',
    businessName: businessName.trim(),
  };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }
  return profile;
}
