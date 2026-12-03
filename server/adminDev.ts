/**
 * TEMPORARY, LOCAL DEVELOPMENT ONLY. Replace with Supabase before production (docs/CMS.md).
 *
 * Stands in for Supabase while it isn't connected, so /admin can be signed into and explored on
 * the Vite dev server:
 *
 *   POST /api/admin-dev/login     email + password, checked against ADMIN_DEV_EMAIL and
 *                                 ADMIN_DEV_PASSWORD in .env.local (never sent to the browser)
 *   POST /api/admin-dev/logout
 *   GET  /api/admin-dev/session
 *   GET  /api/admin-dev/tables    the admin's tables          } signed-in only
 *   POST /api/admin-dev/tables/x  add, change or remove rows  }
 *   GET  /api/admin-dev/files     the files in public/media   }
 *   PUT  /api/admin-dev/media/... store an uploaded file      }
 *   GET  /api/admin-dev/media/... serve it (public, like a storage bucket)
 *
 * The session is an HMAC-signed, HttpOnly, SameSite=Strict cookie; everything is kept in
 * .cms-local/ (git-ignored). It is mounted by vite.config.ts on the dev server only, so it doesn't
 * exist in a build or on Vercel. It is not production authentication: one shared password, no rate
 * limiting, no account recovery.
 */

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname, join, normalize, relative, sep } from 'node:path';

export interface AdminDevEnv {
  ADMIN_DEV_EMAIL?: string;
  ADMIN_DEV_PASSWORD?: string;
}

const COOKIE = 'sphelum_admin_dev';
const DAYS = 7;
const TABLES = ['entries', 'revisions', 'media', 'admins'];

async function readHead(f: string) {
  const { open } = await import('node:fs/promises');
  const h = await open(f, 'r');
  const buf = Buffer.alloc(64 * 1024);
  const { bytesRead } = await h.read(buf, 0, buf.length, 0);
  await h.close();
  return buf.subarray(0, bytesRead);
}

/** Width and height from a WebP, PNG or JPEG header. */
function imageSize(buf: Buffer): { width?: number; height?: number } {
  try {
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
      while (i + 9 < buf.length) {
        const marker = buf[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch {
    // Not a header we can read.
  }
  return {};
}

export function adminDevHandler(root: string, env: AdminDevEnv) {
  const dir = join(root, '.cms-local');
  const files = join(dir, 'media');
  const dbFile = join(dir, 'db.json');
  let secret: Buffer | null = null;
  let writing: Promise<void> = Promise.resolve();

  const getSecret = async () => {
    if (secret) return secret;
    const f = join(dir, 'secret');
    await mkdir(dir, { recursive: true });
    if (!existsSync(f)) await writeFile(f, randomBytes(32).toString('hex'));
    secret = Buffer.from((await readFile(f, 'utf8')).trim(), 'hex');
    return secret;
  };

  const sign = async (payload: string) => createHmac('sha256', await getSecret()).update(payload).digest('base64url');

  const same = (a: string, b: string) => {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
  };

  /** The signed-in email, from the cookie, if its signature and expiry hold. */
  const session = async (req: IncomingMessage): Promise<string | null> => {
    const raw = (req.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
    if (!raw) return null;
    const [body, mac] = raw.split('.');
    if (!body || !mac || !same(mac, await sign(body))) return null;
    try {
      const { email, exp } = JSON.parse(Buffer.from(body, 'base64url').toString()) as { email: string; exp: number };
      return exp > Date.now() ? email : null;
    } catch {
      return null;
    }
  };

  const json = (res: ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    res.end(JSON.stringify(data));
  };

  const body = async (req: IncomingMessage) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    return Buffer.concat(chunks);
  };

  const readDb = async (): Promise<Record<string, unknown[]>> => {
    try {
      return JSON.parse(await readFile(dbFile, 'utf8'));
    } catch {
      return Object.fromEntries(TABLES.map((t) => [t, []]));
    }
  };

  /** A path inside .cms-local/media, or null if it tries to leave it. */
  const inMedia = (p: string) => {
    const full = normalize(join(files, decodeURIComponent(p)));
    return full.startsWith(files + sep) ? full : null;
  };

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const path = url.pathname;
    try {
      if (path === '/login' && req.method === 'POST') {
        if (!env.ADMIN_DEV_EMAIL || !env.ADMIN_DEV_PASSWORD) {
          return json(res, 503, { error: 'Temporary sign-in isn’t set up: add ADMIN_DEV_EMAIL and ADMIN_DEV_PASSWORD to .env.local and restart the dev server.' });
        }
        const { email = '', password = '' } = JSON.parse((await body(req)).toString() || '{}') as { email?: string; password?: string };
        // Both compared in constant time, so a wrong email and a wrong password look the same.
        const emailOk = same(email.trim().toLowerCase(), env.ADMIN_DEV_EMAIL.toLowerCase());
        const passwordOk = same(password, env.ADMIN_DEV_PASSWORD);
        if (!emailOk || !passwordOk) return json(res, 401, { error: 'That email and password don’t match.' });
        const exp = Date.now() + DAYS * 864e5;
        const payload = Buffer.from(JSON.stringify({ email: env.ADMIN_DEV_EMAIL.toLowerCase(), exp })).toString('base64url');
        const cookie = `${COOKIE}=${payload}.${await sign(payload)}; Path=/api/admin-dev; HttpOnly; SameSite=Strict; Max-Age=${DAYS * 86400}`;
        return json(res, 200, { email: env.ADMIN_DEV_EMAIL.toLowerCase() }, { 'Set-Cookie': cookie });
      }
      if (path === '/logout' && req.method === 'POST') {
        return json(res, 200, {}, { 'Set-Cookie': `${COOKIE}=; Path=/api/admin-dev; HttpOnly; SameSite=Strict; Max-Age=0` });
      }
      if (path === '/session') {
        const email = await session(req);
        return json(res, 200, email ? { email } : null);
      }

      // Uploaded files are public, like Supabase's media bucket.
      if (path.startsWith('/media/') && req.method === 'GET') {
        const f = inMedia(path.slice(7));
        if (!f || !existsSync(f)) return json(res, 404, { error: 'Not found' });
        const meta = JSON.parse(await readFile(`${f}.type`, 'utf8').catch(() => '{}')) as { type?: string };
        res.setHeader('Content-Type', meta.type ?? 'application/octet-stream');
        res.setHeader('Cache-Control', 'no-cache');
        return res.end(await readFile(f));
      }

      // Everything else needs the session.
      if (!(await session(req))) return json(res, 401, { error: 'Sign in first.' });

      if (path === '/tables' && req.method === 'GET') return json(res, 200, await readDb());
      if (path.startsWith('/tables/') && req.method === 'POST') {
        const table = path.slice(8);
        if (!TABLES.includes(table)) return json(res, 404, { error: 'Unknown table' });
        // Row by row, so two open tabs don't overwrite each other's work. Writes are queued.
        const { upsert = [], remove = [] } = JSON.parse((await body(req)).toString()) as { upsert?: Array<{ id: unknown }>; remove?: unknown[] };
        await (writing = writing.then(async () => {
          const db = await readDb();
          const key = table === 'admins' ? 'user_id' : 'id';
          const rows = (db[table] ?? []) as Array<Record<string, unknown>>;
          const gone = new Set(remove);
          const next = rows.filter((r) => !gone.has(r[key]));
          for (const u of upsert as Array<Record<string, unknown>>) {
            const i = next.findIndex((r) => r[key] === u[key]);
            if (i >= 0) next[i] = u;
            else next.push(u);
          }
          db[table] = next;
          await mkdir(dir, { recursive: true });
          await writeFile(dbFile, JSON.stringify(db));
        }));
        return json(res, 200, {});
      }
      if (path === '/files' && req.method === 'GET') {
        const pub = join(root, 'public');
        const walk = async (d: string): Promise<string[]> =>
          (await Promise.all((await readdir(d)).map(async (n) => ((await stat(join(d, n))).isDirectory() ? walk(join(d, n)) : [join(d, n)])))).flat();
        const list = await walk(join(pub, 'media'));
        const out = await Promise.all(
          list.map(async (f) => {
            const head = /\.(webp|png|jpe?g)$/i.test(f) ? await readHead(f) : null;
            return { path: '/' + relative(pub, f).split(sep).join('/'), bytes: (await stat(f)).size, ...(head ? imageSize(head) : {}) };
          }),
        );
        return json(res, 200, out);
      }
      if (path.startsWith('/media/') && (req.method === 'PUT' || req.method === 'DELETE')) {
        const f = inMedia(path.slice(7));
        if (!f) return json(res, 400, { error: 'Bad path' });
        if (req.method === 'DELETE') {
          await rm(f, { force: true });
          await rm(`${f}.type`, { force: true });
          return json(res, 200, {});
        }
        await mkdir(dirname(f), { recursive: true });
        await writeFile(f, await body(req));
        await writeFile(`${f}.type`, JSON.stringify({ type: req.headers['content-type'] }));
        return json(res, 200, {});
      }
      next();
    } catch (e) {
      json(res, 500, { error: e instanceof Error ? e.message : String(e) });
    }
  };
}
