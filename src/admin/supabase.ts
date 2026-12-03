import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { localClient } from './localDb';

/**
 * The admin's data connection. The URL and the public (anon) key are safe in the browser: what a
 * signed-in user may read or change is decided by the database's row-level security
 * (supabase/migrations/0001_cms.sql), not here. The service-role key never reaches the browser.
 *
 *   supabase  the two VITE_SUPABASE_* variables are set.
 *   local     TEMPORARY: not set, on the dev server. Content is kept on this machine by the dev
 *             server (server/adminDev.ts, .cms-local/) and doesn't reach the public site.
 *   none      not set, in a build: the admin explains how to connect Supabase.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const configured = !!(url && key);
export const backend: 'supabase' | 'local' | 'none' = configured ? 'supabase' : import.meta.env.DEV ? 'local' : 'none';

export const sb: SupabaseClient = configured
  ? createClient(url!, key!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : backend === 'local'
    ? (localClient as unknown as SupabaseClient)
    : (null as unknown as SupabaseClient);

export const MEDIA_BUCKET = 'media';
