/**
 * The public site's side of the CMS: published content over Supabase's REST API with the public
 * (anon) key, which can read only the `published_entries` view. Plain fetch, so the site doesn't
 * carry the Supabase client; that loads with /admin only.
 *
 * Preview (?preview on any page): a signed-in admin's session, from the admin in the same browser,
 * reads the drafts instead (rpc preview_entries, refused to anyone else by the database).
 *
 * If the CMS isn't configured, is slow or fails, the site keeps its bundled content.
 */

import type { CaseCard } from '../cases/links';
import type { CaseStudy } from '../cases/types';
import { applyDocument, applyEntries } from './apply';
import { copy } from './copy';
import type { CaseDoc, PublicEntry } from './docs';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const cmsConfigured = !!(URL_ && KEY);

const WAIT_MS = 2500;

/** The admin's access token, as supabase-js keeps it in this browser. */
function adminToken(): string | null {
  if (!URL_) return null;
  try {
    const ref = new URL(URL_).hostname.split('.')[0];
    const raw = localStorage.getItem(`sb-${ref}-auth-token`);
    return raw ? (JSON.parse(raw).access_token as string) : null;
  } catch {
    return null;
  }
}

async function rest<T>(path: string, token?: string | null, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), WAIT_MS);
  try {
    const res = await fetch(`${URL_}/rest/v1/${path}`, {
      ...init,
      signal: controller.signal,
      headers: { apikey: KEY!, Authorization: `Bearer ${token ?? KEY}`, 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`CMS ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Drafts for a preview: every entry not archived, cases included. */
let previewEntries: PublicEntry[] | null = null;

/** Loads the published (or, in preview, draft) content and applies it. Never throws. */
export async function loadSite(): Promise<void> {
  if (!cmsConfigured) return;
  const wantsPreview = new URLSearchParams(location.search).has('preview');
  try {
    if (wantsPreview) {
      const token = adminToken();
      if (token) {
        previewEntries = await rest<PublicEntry[]>('rpc/preview_entries', token, { method: 'POST', body: '{}' });
        copy.preview = true;
        const cases = previewEntries.filter((e) => e.type === 'case').sort((a, b) => a.sort - b.sort).map(toCard);
        applyEntries(previewEntries.filter((e) => e.type !== 'case'), cases);
        applyDocument();
        return;
      }
    }
    const [entries, cases] = await Promise.all([
      rest<PublicEntry[]>('published_entries?select=type,key,sort,data,project_key&type=neq.case&order=sort'),
      rest<Array<{ key: string; project_key: string | null; name: string; category: string; cover: string | null }>>(
        'published_entries?select=key,project_key,name:data->>name,category:data->>category,cover:data->>cover&type=eq.case&order=sort',
      ),
    ]);
    applyEntries(
      entries,
      cases.map((c) => ({ key: c.key, project: c.project_key, name: c.name, category: c.category, image: c.cover ?? undefined })),
    );
    applyDocument();
  } catch {
    // Unreachable or refused: the bundled content stays.
  }
}

function toCard(e: PublicEntry): CaseCard {
  const d = e.data as CaseDoc;
  return { key: e.key, project: e.project_key, name: d.name, category: d.category, image: d.cover };
}

/** One case study from the CMS (published, or the draft in preview), or null to use the bundled page. */
export async function loadCaseFromCms(slug: string): Promise<CaseStudy | null> {
  if (!cmsConfigured) return null;
  if (previewEntries) {
    const e = previewEntries.find((p) => p.type === 'case' && p.key === slug);
    return e ? ({ ...(e.data as CaseDoc), slug } as CaseStudy) : null;
  }
  try {
    const rows = await rest<Array<{ data: CaseDoc }>>(`published_entries?select=data&type=eq.case&key=eq.${encodeURIComponent(slug)}`);
    return rows[0] ? ({ ...rows[0].data, slug } as CaseStudy) : null;
  } catch {
    return null;
  }
}
