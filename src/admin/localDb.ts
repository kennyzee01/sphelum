/**
 * TEMPORARY, LOCAL DEVELOPMENT ONLY. Replace with Supabase before production (docs/CMS.md).
 *
 * The part of the Supabase client the admin uses (from/select/insert/update/delete, rpc, storage),
 * answered from tables the dev server keeps in .cms-local/db.json (server/adminDev.ts). It lets
 * the admin be explored before Supabase is connected; the dev server refuses it without the
 * temporary sign-in. Content saved here stays on this machine: the public site doesn't read it.
 *
 * Every query reads the tables afresh and every write sends only the rows it changed, so two open
 * tabs see each other's work and don't overwrite it.
 *
 * On first use the tables are filled from the site's bundled content (src/cms/bundled.ts) and the
 * files in public/media, as the real import (npm run cms:seed) does for Supabase.
 */

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Tables = Record<'entries' | 'revisions' | 'media' | 'admins', Row[]>;
type Result = { data: any; error: { message: string; code?: string } | null }; // eslint-disable-line @typescript-eslint/no-explicit-any

const API = '/api/admin-dev';
const now = () => new Date().toISOString();
const err = (message: string, code?: string): Result => ({ data: null, error: { message, code } });

let seeding: Promise<void> | null = null;

async function request(path: string, init?: RequestInit) {
  const res = await fetch(`${API}/${path}`, { credentials: 'same-origin', ...init });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? `Local CMS: ${res.status}`);
  return data;
}

async function fetchTables(): Promise<Tables> {
  const t = (await request('tables')) as Tables;
  for (const k of ['entries', 'revisions', 'media', 'admins'] as const) t[k] ??= [];
  return t;
}

/** The tables as they are now; filled from the bundled content the first time. */
async function load(): Promise<Tables> {
  const t = await fetchTables();
  if (t.entries.length && t.media.length) return t;
  await (seeding ??= seed(t).finally(() => (seeding = null)));
  return fetchTables();
}

/** Sends the rows a change touched: added or changed, and removed (by id). */
const commit = (name: keyof Tables, upsert: Row[], remove: unknown[] = []) =>
  upsert.length || remove.length ? request(`tables/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ upsert, remove }) }) : null;

async function seed(t: Tables) {
  const { bundledEntries } = await import('../cms/bundled');
  const list = await bundledEntries();
  // Only what isn't there yet, so a second run (another tab, a reload mid-way) adds nothing twice.
  const entries: Row[] = [];
  const media: Row[] = [];
  const ids = new Map<string, string>(t.entries.map((e) => [`${e.type}:${e.key}`, e.id as string]));
  for (const e of [...list.filter((x) => x.type !== 'case'), ...list.filter((x) => x.type === 'case')]) {
    if (ids.has(`${e.type}:${e.key}`)) continue;
    const id = crypto.randomUUID();
    ids.set(`${e.type}:${e.key}`, id);
    const data = structuredClone(e.data);
    entries.push({ id, type: e.type, key: e.key, sort: e.sort, status: 'published', data, draft: structuredClone(data), project_id: e.project ? ids.get(`project:${e.project}`) ?? null : null, created_at: now(), updated_at: now(), published_at: now() });
  }
  const files = (await request('files')) as Array<{ path: string; bytes: number; width?: number; height?: number }>;
  const groups = new Map<string, Row>();
  for (const f of files) {
    const sized = /^(.*)-(\d{3,4})\.webp$/.exec(f.path);
    if (sized) {
      const g = groups.get(sized[1]) ?? { url: sized[1], kind: 'image', mime: 'image/webp', widths: [], bytes: 0, width: null, height: null };
      g.widths.push(Number(sized[2]));
      g.bytes += f.bytes;
      if (f.width && f.width >= (g.width ?? 0)) Object.assign(g, { width: f.width, height: f.height });
      groups.set(sized[1], g);
    } else if (/\.(webp|png|jpe?g|gif|svg|mp4|webm)$/i.test(f.path)) {
      const video = /\.(mp4|webm)$/i.test(f.path);
      groups.set(f.path, { url: f.path, kind: video ? 'video' : 'image', mime: null, widths: [], bytes: f.bytes, width: f.width ?? null, height: f.height ?? null });
    }
  }
  const known = new Set(t.media.map((m) => m.url as string));
  for (const g of groups.values()) {
    if (known.has(g.url as string)) continue;
    const parts = (g.url as string).split('/');
    media.push({ ...g, id: crypto.randomUUID(), storage_path: null, widths: (g.widths as number[]).sort((a, b) => a - b), folder: parts.slice(2, -1).join('/'), name: parts.at(-1)!.replace(/\.[^.]+$/, ''), alt: '', video: {}, builtin: true, created_at: now(), updated_at: now() });
  }
  await Promise.all([commit('entries', entries), commit('media', media)]);
}

/** Revision ids are numbers, as in Postgres; time-based so two tabs don't pick the same one. */
let lastRevision = 0;
const nextRevision = () => (lastRevision = Math.max(Date.now(), lastRevision + 1));

/** The rules the database enforces (supabase/migrations/0001_cms.sql), kept here too. */
function guard(r: Row, old?: Row): Result | null {
  if (r.type === 'case' && r.status === 'published' && !r.project_id) {
    if (old?.project_id && old.status === 'published') r.status = 'draft';
    else return err('Link the case study to its project before publishing it.');
  }
  if (r.status === 'published' && r.data == null) return err('Nothing has been published yet: publish the draft.');
  return null;
}

class Query implements PromiseLike<Result> {
  private filters: Array<(r: Row) => boolean> = [];
  private orders: Array<[string, boolean]> = [];
  private max?: number;
  private op: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select';
  private payload: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  private one: 'single' | 'maybe' | null = null;
  constructor(private table: keyof Tables) {}

  select() {
    return this;
  }
  insert(p: unknown) {
    this.op = 'insert';
    this.payload = p;
    return this;
  }
  upsert(p: unknown) {
    this.op = 'upsert';
    this.payload = p;
    return this;
  }
  update(p: unknown) {
    this.op = 'update';
    this.payload = p;
    return this;
  }
  delete() {
    this.op = 'delete';
    return this;
  }
  eq(k: string, v: unknown) {
    this.filters.push((r) => r[k] === v);
    return this;
  }
  like(k: string, pattern: string) {
    const re = new RegExp(`^${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*')}$`);
    this.filters.push((r) => re.test(String(r[k])));
    return this;
  }
  order(k: string, o?: { ascending?: boolean }) {
    this.orders.push([k, o?.ascending !== false]);
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  single() {
    this.one = 'single';
    return this;
  }
  maybeSingle() {
    this.one = 'maybe';
    return this;
  }

  private async run(): Promise<Result> {
    const t = await load();
    const all = t[this.table];
    let rows: Row[] = [];
    if (this.op === 'insert' || this.op === 'upsert') {
      for (const p of ([] as Row[]).concat(this.payload)) {
        const dupe = this.table === 'entries' ? all.find((r) => r.type === p.type && r.key === p.key) : this.table === 'media' ? all.find((r) => r.url === p.url) : this.table === 'admins' ? all.find((r) => r.user_id === p.user_id) : undefined;
        if (dupe && this.op === 'insert') return err('duplicate key', '23505');
        if (dupe) {
          Object.assign(dupe, structuredClone(p));
          rows.push(dupe);
          continue;
        }
        const row: Row = { id: this.table === 'revisions' ? nextRevision() : crypto.randomUUID(), created_at: now(), updated_at: now(), ...(this.table === 'entries' ? { status: 'draft', data: null, sort: 0, project_id: null } : {}), ...(this.table === 'media' ? { video: {}, widths: [], folder: '', alt: '', builtin: false } : {}), ...structuredClone(p) };
        const bad = this.table === 'entries' ? guard(row) : null;
        if (bad) return bad;
        all.push(row);
        rows.push(row);
      }
    } else {
      rows = all.filter((r) => this.filters.every((f) => f(r)));
      if (this.op === 'update') {
        for (const r of rows) {
          if (this.table === 'entries' && this.payload.key && all.some((x) => x !== r && x.type === r.type && x.key === this.payload.key)) return err('duplicate key', '23505');
          const old = { ...r };
          Object.assign(r, structuredClone(this.payload), this.table === 'entries' ? { updated_at: now() } : {});
          const bad = this.table === 'entries' ? guard(r, old) : null;
          if (bad) {
            Object.assign(r, old);
            return bad;
          }
        }
      } else if (this.op === 'delete') {
        if (this.table === 'media' && rows.some((r) => r.builtin)) return err('Files bundled with the site can’t be deleted.');
        if (this.table === 'entries') {
          // As the database does: a deleted project's case studies are unlinked, and its revisions go.
          const unlinked = new Set<unknown>();
          for (const r of t.entries) {
            if (!rows.includes(r) && rows.some((d) => d.id === r.project_id)) {
              guard(Object.assign(r, { project_id: null, updated_at: now() }), { ...r, project_id: 'x' });
              unlinked.add(r.id);
            }
          }
          await commit(
            'revisions',
            [],
            t.revisions.filter((v) => rows.some((d) => d.id === v.entry_id)).map((v) => v.id),
          );
          await commit('entries', t.entries.filter((r) => unlinked.has(r.id)));
        }
        await commit(this.table, [], rows.map((r) => r[this.table === 'admins' ? 'user_id' : 'id']));
      }
      if (this.op === 'update') await commit(this.table, rows);
    }
    if (this.op === 'insert' || this.op === 'upsert') await commit(this.table, rows);
    for (const [k, asc] of [...this.orders].reverse()) rows = [...rows].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (asc ? 1 : -1));
    if (this.max !== undefined) rows = rows.slice(0, this.max);
    const data = structuredClone(rows);
    if (this.one) return data[0] || this.one === 'maybe' ? { data: data[0] ?? null, error: null } : err('Not found');
    return { data, error: null };
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, fail?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return this.run().then(ok, fail);
  }
}

export const localClient = {
  from: (table: keyof Tables) => new Query(table),
  async rpc(name: string, args: Record<string, unknown>): Promise<Result> {
    const t = await load();
    if (name === 'publish_entry') {
      const r = t.entries.find((x) => x.id === args.entry);
      if (!r) return err('Entry not found.');
      const old = { ...r };
      Object.assign(r, { data: structuredClone(r.draft), status: 'published', published_at: now(), updated_at: now() });
      const bad = guard(r, old);
      if (bad) {
        Object.assign(r, old);
        return bad;
      }
      const revision = { id: nextRevision(), entry_id: r.id, data: structuredClone(r.data), created_at: now() };
      await Promise.all([commit('entries', [r]), commit('revisions', [revision])]);
      return { data: structuredClone(r), error: null };
    }
    return err('Managing admins needs Supabase: the temporary local sign-in has a single account.');
  },
  storage: {
    from: () => ({
      async upload(path: string, body: Blob, o?: { contentType?: string }) {
        try {
          await request(`media/${path}`, { method: 'PUT', headers: { 'Content-Type': o?.contentType ?? body.type }, body });
          return { error: null };
        } catch (e) {
          return { error: { message: (e as Error).message } };
        }
      },
      async remove(paths: string[]) {
        await Promise.all(paths.map((p) => request(`media/${p}`, { method: 'DELETE' }).catch(() => null)));
        return { error: null };
      },
      getPublicUrl: (path: string) => ({ data: { publicUrl: `${API}/media/${path}` } }),
    }),
  },
};
