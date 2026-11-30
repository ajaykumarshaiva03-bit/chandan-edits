import { createClient, SupabaseClient } from '@supabase/supabase-js';

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

function buildClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
}

export let isSupabaseConfigured = Boolean(envUrl && envAnonKey);
export let supabase: SupabaseClient | null = isSupabaseConfigured ? buildClient(envUrl, envAnonKey) : null;

let pendingInit: Promise<SupabaseClient | null> | null = null;

export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  if (supabase) return supabase;
  if (pendingInit) return pendingInit;

  pendingInit = (async () => {
    try {
      const res = await fetch('/api/public-config');
      if (!res.ok) return null;
      const data = (await res.json()) as { supabaseUrl?: string; supabaseAnonKey?: string };
      const url = data.supabaseUrl?.trim() || '';
      const key = data.supabaseAnonKey?.trim() || '';
      if (url && key) {
        supabase = buildClient(url, key);
        isSupabaseConfigured = true;
        return supabase;
      }
    } catch {
      // Ignore network errors during runtime config lookup
    }
    return null;
  })();

  return pendingInit;
}
