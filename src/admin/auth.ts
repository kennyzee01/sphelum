/**
 * Who is signed in to /admin. The admin screens use only this interface, never a provider
 * directly, so the provider can change without touching them.
 *
 *   supabase  Supabase Auth, once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set. Access is
 *             the `admins` table, enforced by the database (supabase/migrations/0001_cms.sql).
 *   local     TEMPORARY, DEVELOPMENT ONLY: the dev server's stand-in (server/adminDev.ts), one
 *             email and password from .env.local. It exists only under `npm run dev` and must be
 *             replaced by Supabase before production. It is not secure authentication.
 *
 * Moving to Supabase is configuration, not code: set the two VITE_SUPABASE_* variables and the
 * `supabase` adapter is used everywhere instead (docs/CMS.md).
 */

import { backend, sb } from './supabase';

export interface AdminUser {
  email: string;
  role: 'owner' | 'editor';
}

export type AuthEvent = 'signed-in' | 'signed-out' | 'recovery';

export interface AuthAdapter {
  kind: 'supabase' | 'local';
  /** The signed-in admin; `account` alone when signed in but not an admin. */
  current(): Promise<{ admin: AdminUser | null; account: string | null }>;
  /** Throws an Error whose message can be shown as it is. */
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  onChange(listener: (e: AuthEvent) => void): () => void;
  /** Supabase only: a reset link by email, and setting the new password. */
  resetPassword?(email: string): Promise<void>;
  updatePassword?(password: string): Promise<void>;
}

/* ------------------------------------------------------------- supabase */

const supabaseAuth: AuthAdapter = {
  kind: 'supabase',
  async current() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return { admin: null, account: null };
    const { data: row } = await sb.from('admins').select('email,role').eq('user_id', data.session.user.id).maybeSingle();
    return { admin: (row as AdminUser | null) ?? null, account: data.session.user.email ?? '' };
  },
  async signIn(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'That email and password don’t match.' : error.message);
  },
  async signOut() {
    await sb.auth.signOut();
  },
  onChange(listener) {
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') listener('recovery');
      else if (event === 'SIGNED_OUT') listener('signed-out');
      else if (event === 'SIGNED_IN') listener('signed-in');
    });
    return () => data.subscription.unsubscribe();
  },
  async resetPassword(email) {
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
    if (error) throw new Error(error.message);
  },
  async updatePassword(password) {
    const { error } = await sb.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  },
};

/* ---------------------------------------------- local (TEMPORARY, dev only) */

const listeners = new Set<(e: AuthEvent) => void>();

async function call(path: string, init?: RequestInit) {
  let res: Response;
  try {
    res = await fetch(`/api/admin-dev/${path}`, { credentials: 'same-origin', ...init, headers: { 'Content-Type': 'application/json' } });
  } catch {
    throw new Error('The development server isn’t answering. Is `npm run dev` running?');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? `Sign-in failed (${res.status}).`);
  return data;
}

const localAuth: AuthAdapter = {
  kind: 'local',
  async current() {
    const s = (await call('session')) as { email: string } | null;
    // The single development account is the owner.
    return s ? { admin: { email: s.email, role: 'owner' }, account: s.email } : { admin: null, account: null };
  },
  async signIn(email, password) {
    await call('login', { method: 'POST', body: JSON.stringify({ email, password }) });
    listeners.forEach((l) => l('signed-in'));
  },
  async signOut() {
    await call('logout', { method: 'POST' });
    listeners.forEach((l) => l('signed-out'));
  },
  onChange(listener) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};

export const auth: AuthAdapter | null = backend === 'supabase' ? supabaseAuth : backend === 'local' ? localAuth : null;
