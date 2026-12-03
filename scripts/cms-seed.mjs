/**
 * The one-time import: copies the site's current content into the CMS, published exactly as it
 * shows today, and lists the files in public/media in the media library. Run it once, after the
 * migration and after creating your user in Supabase:
 *
 *   npm run cms:seed
 *
 * Reads from .env.local: VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (server only, never
 * VITE_-prefixed) and ADMIN_EMAIL (the account made owner).
 *
 * Safe to run again: entries and media already in the CMS are left alone, so edits made in the
 * admin are never overwritten. `--force` replaces the CMS's entries with the bundled content.
 */

import { createClient } from '@supabase/supabase-js';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { createServer, loadEnv } from 'vite';

const force = process.argv.includes('--force');
const env = loadEnv('development', process.cwd(), '');
const url = env.VITE_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = env.ADMIN_EMAIL;

if (!url || !serviceKey) {
  console.error('Set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first (see docs/CMS.md).');
  process.exit(1);
}

const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const fail = (what, error) => {
  if (error) {
    console.error(`${what}: ${error.message}`);
    process.exit(1);
  }
};

/* -------------------------------------------------------------- owner */

if (adminEmail) {
  let user = null;
  for (let page = 1; !user; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    fail('Reading users', error);
    user = data.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase()) ?? null;
    if (data.users.length < 200) break;
  }
  if (!user) {
    console.error(`No Supabase user has the email ${adminEmail}. Create it under Authentication → Users first.`);
    process.exit(1);
  }
  const { error } = await db.from('admins').upsert({ user_id: user.id, email: adminEmail.toLowerCase(), role: 'owner' });
  fail('Adding the owner', error);
  console.log(`Owner: ${adminEmail}`);
} else {
  console.warn('ADMIN_EMAIL is not set: no one has been given access to /admin yet.');
}

/* ------------------------------------------------------------ entries */

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let entries;
try {
  const { bundledEntries } = await vite.ssrLoadModule('/src/cms/bundled.ts');
  entries = await bundledEntries();
} finally {
  await vite.close();
}

const { data: existing, error: readError } = await db.from('entries').select('id,type,key');
fail('Reading entries', readError);
const has = (e) => existing.find((x) => x.type === e.type && x.key === e.key);

let added = 0;
let replaced = 0;
const ids = new Map(existing.map((x) => [`${x.type}:${x.key}`, x.id]));
// Projects first: case studies point at them.
const ordered = [...entries.filter((e) => e.type !== 'case'), ...entries.filter((e) => e.type === 'case')];
for (const e of ordered) {
  const found = has(e);
  if (found && !force) continue;
  const project_id = e.project ? ids.get(`project:${e.project}`) ?? null : null;
  const row = { type: e.type, key: e.key, sort: e.sort, draft: e.data, data: e.data, status: 'published', published_at: new Date().toISOString(), project_id };
  const { data, error } = found
    ? await db.from('entries').update(row).eq('id', found.id).select('id').single()
    : await db.from('entries').insert(row).select('id').single();
  fail(`Saving ${e.type} ${e.key}`, error);
  ids.set(`${e.type}:${e.key}`, data.id);
  await db.from('revisions').insert({ entry_id: data.id, data: e.data });
  found ? replaced++ : added++;
}
console.log(`Entries: ${added} added${force ? `, ${replaced} replaced` : ''}, ${entries.length - added - replaced} already there.`);

/* -------------------------------------------------------------- media */

async function* walk(dir) {
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Width and height from a WebP, PNG or JPEG header. */
function size(buf) {
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  return { width: null, height: null };
}

const root = join(process.cwd(), 'public');
const groups = new Map();
const mimes = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm' };
for await (const file of walk(join(root, 'media'))) {
  const web = '/' + relative(root, file).split(sep).join('/');
  const ext = web.split('.').pop().toLowerCase();
  if (!mimes[ext]) continue;
  const bytes = (await stat(file)).size;
  const sized = /^(.*)-(\d{3,4})\.webp$/.exec(web);
  if (sized) {
    const g = groups.get(sized[1]) ?? { url: sized[1], kind: 'image', mime: 'image/webp', widths: [], bytes: 0, largest: null };
    const w = Number(sized[2]);
    g.widths.push(w);
    g.bytes += bytes;
    if (!g.largest || w > g.largest.w) g.largest = { w, file };
    groups.set(sized[1], g);
  } else {
    groups.set(web, { url: web, kind: mimes[ext].startsWith('video') ? 'video' : 'image', mime: mimes[ext], widths: [], bytes, largest: { file } });
  }
}

const { data: known, error: mediaError } = await db.from('media').select('url');
fail('Reading media', mediaError);
const knownUrls = new Set(known.map((m) => m.url));
const rows = [];
for (const g of groups.values()) {
  if (knownUrls.has(g.url)) continue;
  const dims = g.kind === 'image' ? size(await readFile(g.largest.file)) : { width: null, height: null };
  const parts = g.url.split('/');
  rows.push({
    url: g.url,
    storage_path: null,
    kind: g.kind,
    mime: g.mime,
    bytes: g.bytes,
    width: dims.width,
    height: dims.height,
    widths: g.widths.sort((a, b) => a - b),
    folder: parts.slice(2, -1).join('/'),
    name: parts.at(-1).replace(/\.[^.]+$/, ''),
    alt: '',
    builtin: true,
  });
}
for (let i = 0; i < rows.length; i += 200) {
  const { error } = await db.from('media').insert(rows.slice(i, i + 200));
  fail('Listing media', error);
}
console.log(`Media: ${rows.length} files listed, ${groups.size - rows.length} already there.`);
console.log('Done. Sign in at /admin.');
