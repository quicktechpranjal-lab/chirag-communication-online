import { createClient } from '@supabase/supabase-js';

// Values come from environment variables (.env locally, Netlify env vars online).
// Only the public "anon" key is used in the browser. Security is enforced by
// Supabase Row Level Security policies (supabase/01_schema.sql).
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('YOUR-PROJECT-ID') && !anonKey.includes('YOUR-SUPABASE')
);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true }
    })
  : null;

export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';
