import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Demo mode: no Supabase configured (or forced). Data lives in this browser only.
export const DEMO = import.meta.env.VITE_DEMO === 'true' || !url || !key;

export const supabase = DEMO ? null : createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
