import fs from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin, type PreviewServer, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import { adminDevHandler } from './server/adminDev.ts';
import { handleEnquiry, type EnquiryEnv } from './server/enquiry.ts';

/**
 * Project enquiries (/api/enquiry) on the dev and preview servers, configured in .env.local
 * (RESEND_API_KEY, ENQUIRY_TO, ENQUIRY_FROM, ENQUIRY_WEBHOOK_URL). In production the same handler
 * runs as api/enquiry.ts. See server/enquiry.ts.
 */
function enquiryEndpoint(): Plugin {
  let env: EnquiryEnv = {};
  const mount = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use('/api/enquiry', async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const request = new Request('http://localhost/api/enquiry', {
        method: req.method,
        headers: { 'Content-Type': 'application/json' },
        body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
      });
      const response = await handleEnquiry(request, env, req.socket.remoteAddress ?? 'local');
      res.statusCode = response.status;
      response.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(await response.text());
    });
  };
  return {
    name: 'enquiry-endpoint',
    configResolved(config) {
      const all = loadEnv(config.mode, config.root, '');
      env = { RESEND_API_KEY: all.RESEND_API_KEY, ENQUIRY_TO: all.ENQUIRY_TO, ENQUIRY_FROM: all.ENQUIRY_FROM, ENQUIRY_WEBHOOK_URL: all.ENQUIRY_WEBHOOK_URL };
    },
    configureServer: mount,
    configurePreviewServer: mount,
  };
}

/**
 * TEMPORARY: the admin's stand-in for Supabase (/api/admin-dev), on the dev server only, so it is
 * never part of a build or a deployment. See server/adminDev.ts. Remove once Supabase is connected.
 */
function adminDevEndpoint(): Plugin {
  return {
    name: 'admin-dev-endpoint',
    apply: 'serve',
    configureServer(server) {
      const all = loadEnv(server.config.mode, server.config.root, '');
      server.middlewares.use('/api/admin-dev', adminDevHandler(server.config.root, { ADMIN_DEV_EMAIL: all.ADMIN_DEV_EMAIL, ADMIN_DEV_PASSWORD: all.ADMIN_DEV_PASSWORD }));
    },
  };
}

/**
 * TEMPORARY: receives on-device diagnostics (src/debug/diag.ts, opened with ?diag) on the dev and
 * preview servers (never in a deployment), and appends them to .diag/<device>.jsonl. Remove with
 * src/debug once the mobile rendering investigation is closed.
 */
function diagEndpoint(): Plugin {
  let root = '';
  const mount = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use('/__diag', async (req, res) => {
      if (req.method !== 'POST') return void ((res.statusCode = 405), res.end());
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      try {
        const { session, ua, entries } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        const device = /iPhone|iPad/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';
        const dir = path.join(root, '.diag');
        await fs.mkdir(dir, { recursive: true });
        const head = { at: new Date().toISOString(), from: req.socket.remoteAddress, session, ua };
        const lines = (entries as unknown[]).map((e) => `${JSON.stringify({ ...head, ...(e as object) })}\n`).join('');
        await fs.appendFile(path.join(dir, `${device}.jsonl`), lines);
        res.statusCode = 204;
      } catch {
        res.statusCode = 400;
      }
      res.end();
    });
  };
  return {
    name: 'diag-endpoint',
    configResolved(config) {
      root = config.root;
    },
    configureServer: mount,
    configurePreviewServer: mount,
  };
}

export default defineConfig({
  plugins: [react(), enquiryEndpoint(), adminDevEndpoint(), diagEndpoint()],
});
