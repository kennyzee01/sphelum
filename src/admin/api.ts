/**
 * Everything the admin reads and writes. Each call goes through Supabase with the signed-in
 * admin's session; the database refuses anyone else (row-level security), so nothing here is a
 * security boundary on its own.
 */

import type { EntryStatus, EntryType } from '../cms/docs';
import { MEDIA_BUCKET, sb } from './supabase';

export interface Entry<T = unknown> {
  id: string;
  type: EntryType;
  key: string;
  project_id: string | null;
  sort: number;
  status: EntryStatus;
  data: T | null;
  draft: T;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface Media {
  id: string;
  url: string;
  storage_path: string | null;
  kind: 'image' | 'video' | 'file';
  mime: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
  widths: number[];
  folder: string;
  name: string;
  alt: string;
  video: { autoplay?: boolean; muted?: boolean; loop?: boolean; poster?: string; fit?: 'contain' | 'cover' };
  builtin: boolean;
  created_at: string;
  updated_at: string;
}

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

/* ------------------------------------------------------------------ entries */

const COLUMNS = 'id,type,key,project_id,sort,status,data,draft,created_at,updated_at,published_at';

export async function listEntries<T = unknown>(type?: EntryType): Promise<Entry<T>[]> {
  let q = sb.from('entries').select(COLUMNS).order('sort').order('created_at');
  if (type) q = q.eq('type', type);
  const { data, error } = await q;
  fail(error);
  return (data ?? []) as Entry<T>[];
}

export async function getEntry<T = unknown>(type: EntryType, key: string): Promise<Entry<T> | null> {
  const { data, error } = await sb.from('entries').select(COLUMNS).eq('type', type).eq('key', key).maybeSingle();
  fail(error);
  return data as Entry<T> | null;
}

export async function createEntry<T>(type: EntryType, key: string, draft: T, extra: { project_id?: string | null; sort?: number } = {}) {
  const sort = extra.sort ?? (await nextSort(type));
  const { data, error } = await sb
    .from('entries')
    .insert({ type, key, draft, status: 'draft', project_id: extra.project_id ?? null, sort })
    .select(COLUMNS)
    .single();
  if (error?.code === '23505') throw new Error(`“${key}” is already taken. Choose another slug.`);
  fail(error);
  return data as Entry<T>;
}

async function nextSort(type: EntryType) {
  const { data } = await sb.from('entries').select('sort').eq('type', type).order('sort', { ascending: false }).limit(1);
  return ((data?.[0]?.sort as number | undefined) ?? -1) + 1;
}

async function update<T>(id: string, patch: Record<string, unknown>) {
  const { data, error } = await sb.from('entries').update(patch).eq('id', id).select(COLUMNS).single();
  if (error?.code === '23505') throw new Error('That slug is already taken.');
  fail(error);
  return data as Entry<T>;
}

export const saveDraft = <T>(id: string, draft: T) => update<T>(id, { draft });
export const setKey = <T>(id: string, key: string) => update<T>(id, { key });
export const setProject = <T>(id: string, project_id: string | null) => update<T>(id, { project_id });
export const unpublish = <T>(id: string) => update<T>(id, { status: 'draft' });
export const archive = <T>(id: string) => update<T>(id, { status: 'archived' });
export const restore = <T>(id: string) => update<T>(id, { status: 'draft' });

/** The draft goes live, and a revision is kept (rpc publish_entry). */
export async function publish<T>(id: string) {
  const { data, error } = await sb.rpc('publish_entry', { entry: id });
  fail(error);
  return data as Entry<T>;
}

/** Back to what is live. */
export const discard = <T>(e: Entry<T>) => update<T>(e.id, { draft: e.data });

export async function removeEntry(id: string) {
  const { error } = await sb.from('entries').delete().eq('id', id);
  fail(error);
}

/**
 * Deletes a case study and its publishing history. Its project and its media are left alone.
 * With `leaveJourney` (its project's slug), the project also comes off the Selected work list, in
 * the draft and the live copy, so a later case study doesn't put it back there by itself.
 */
export async function deleteCase(id: string, leaveJourney?: string) {
  await removeEntry(id);
  if (!leaveJourney) return;
  try {
    const j = await getEntry<{ projects: string[] }>('section', 'journey');
    if (!j) return;
    const without = (d: { projects: string[] }) => ({ ...d, projects: d.projects.filter((k) => k !== leaveJourney) });
    await update(j.id, { draft: without(j.draft), ...(j.data ? { data: without(j.data) } : {}) });
  } catch (e) {
    throw new Error(`The case study was deleted, but its project couldn’t be taken off Selected work: ${e instanceof Error ? e.message : e}`);
  }
}

/** A copy as a new draft, under a free slug. `rename` gets the copy and its slug. */
export async function duplicate<T>(e: Entry<T>, rename?: (draft: T, key: string) => T) {
  const { data } = await sb.from('entries').select('key').eq('type', e.type).like('key', `${e.key}-copy%`);
  const taken = new Set((data ?? []).map((r) => r.key as string));
  let key = `${e.key}-copy`;
  for (let n = 2; taken.has(key); n++) key = `${e.key}-copy-${n}`;
  const draft = rename ? rename(structuredClone(e.draft), key) : structuredClone(e.draft);
  return createEntry<T>(e.type, key, draft, { project_id: e.project_id });
}

/** Saves a new order: `ids` from first to last. */
export async function reorder(ids: string[]) {
  const results = await Promise.all(ids.map((id, sort) => sb.from('entries').update({ sort }).eq('id', id)));
  for (const r of results) fail(r.error);
}

export const hasChanges = (e: Entry) => e.status === 'published' && JSON.stringify(e.data) !== JSON.stringify(e.draft);

export async function revisions(entryId: string) {
  const { data, error } = await sb.from('revisions').select('id,created_at,data').eq('entry_id', entryId).order('created_at', { ascending: false }).limit(20);
  fail(error);
  return (data ?? []) as Array<{ id: number; created_at: string; data: unknown }>;
}

/* -------------------------------------------------------------------- media */

export async function listMedia(): Promise<Media[]> {
  const { data, error } = await sb.from('media').select('*').order('created_at', { ascending: false });
  fail(error);
  return (data ?? []) as Media[];
}

export async function updateMedia(id: string, patch: Partial<Pick<Media, 'name' | 'alt' | 'folder' | 'video'>>) {
  const { data, error } = await sb.from('media').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select('*').single();
  fail(error);
  return data as Media;
}

/** Every storage file behind a media item: each exported width, or the one file. */
export function storageFiles(m: Media): string[] {
  if (!m.storage_path) return [];
  if (m.widths.length) return m.widths.map((w) => `${m.storage_path}-${w}.webp`);
  return [m.storage_path];
}

export async function removeMedia(m: Media) {
  if (m.builtin) throw new Error('This file ships with the site and can’t be deleted here.');
  const files = storageFiles(m);
  if (m.video.poster?.includes(`/${MEDIA_BUCKET}/`)) files.push(m.video.poster.split(`/${MEDIA_BUCKET}/`)[1]);
  if (files.length) {
    const { error } = await sb.storage.from(MEDIA_BUCKET).remove(files);
    fail(error);
  }
  const { error } = await sb.from('media').delete().eq('id', m.id);
  fail(error);
}

export const publicUrl = (path: string) => sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;

/** The file a picture field stores for a media item: its largest export, or the file itself. */
export const mediaSrc = (m: Media) => (m.widths.length ? `${m.url}-${Math.max(...m.widths)}.webp` : m.url);

/** A thumbnail-sized file for the library. */
export const mediaThumb = (m: Media) => (m.widths.length ? `${m.url}-${Math.min(...m.widths)}.webp` : m.kind === 'video' ? m.video.poster ?? '' : m.url);

/** Where a media item is referenced: entries whose draft or live copy mention it. */
export function usageOf(m: Media, entries: Entry[]) {
  const needles = [`"${m.url}"`, ...m.widths.map((w) => `"${m.url}-${w}.webp"`)];
  return entries.filter((e) => {
    const text = JSON.stringify(e.draft) + JSON.stringify(e.data);
    return needles.some((n) => text.includes(n));
  });
}

/* ----------------------------------------------------------------- admins */

export async function listAdmins() {
  const { data, error } = await sb.from('admins').select('user_id,email,role,created_at').order('created_at');
  fail(error);
  return (data ?? []) as Array<{ user_id: string; email: string; role: 'owner' | 'editor'; created_at: string }>;
}

export async function addAdmin(email: string, role: 'owner' | 'editor') {
  const { error } = await sb.rpc('add_admin', { admin_email: email, admin_role: role });
  fail(error);
}

export async function removeAdmin(userId: string) {
  const { error } = await sb.from('admins').delete().eq('user_id', userId);
  fail(error);
}
