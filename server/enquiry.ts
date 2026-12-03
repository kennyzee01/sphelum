/*
  Project enquiries (/api/enquiry), from the Let's connect modal. Web-standard Request → Response, so the same
  handler runs in the Vite dev/preview server (vite.config.ts), as a Vercel function (api/enquiry.ts), or on any host
  that speaks fetch.

  An enquiry is only reported as sent once a delivery channel has accepted it:

    RESEND_API_KEY + ENQUIRY_TO    Email via Resend (resend.com). ENQUIRY_FROM is the sender, e.g.
                                   "Sphelum <hello@yourdomain.com>" on a domain verified in Resend; without it,
                                   Resend's test sender is used, which only delivers to the Resend account's own email.
    ENQUIRY_WEBHOOK_URL            Optional second channel: the enquiry POSTed as JSON to an HTTPS endpoint that
                                   answers 2xx once it has stored or forwarded it (Formspree, Zapier/Make, a CRM).

  With neither set the endpoint answers 503 {error:'not_configured'}. Nothing is stored here. All settings are
  server-only; nothing secret reaches the browser.

  Protection: server-side validation, a hidden field bots fill in, a minimum time to complete, 5 enquiries per 10
  minutes per address, and an id per enquiry so a double click or a retry is delivered once (per server instance).
*/

export type EnquiryEnv = { RESEND_API_KEY?: string; ENQUIRY_TO?: string; ENQUIRY_FROM?: string; ENQUIRY_WEBHOOK_URL?: string };

type Enquiry = {
  id: string;
  name: string;
  email: string;
  company?: string;
  intent: string;
  services: string[];
  otherService?: string;
  description: string;
  stage: string;
  timeline: string;
};

// The labels behind the ids the modal sends (src/connect/content.ts). Unknown ids are refused.
const INTENTS: Record<string, string> = {
  project: 'I have a project',
  design: 'I need design help',
  engineering: 'I need engineering services',
  collaboration: 'I’m exploring a collaboration',
  idea: 'I have an idea',
  other: 'Something else',
};
const SERVICES: Record<string, string> = {
  product: 'Product Design / UI/UX',
  'web-design': 'Website Design',
  'web-dev': 'Website Development',
  branding: 'Branding & Visual Identity',
  direction: 'Creative Direction',
  marketing: 'Digital Marketing',
  electrical: 'Electrical Engineering',
  other: 'Other',
};
const STAGES: Record<string, string> = {
  idea: 'Just an idea',
  planning: 'Planning and figuring things out',
  building: 'Already building',
  existing: 'An existing product or business',
  improving: 'Looking to improve something',
};
const TIMELINES: Record<string, string> = {
  asap: 'As soon as possible',
  '1-3': 'Within 1–3 months',
  '3-6': 'Within 3–6 months',
  exploring: 'Just exploring for now',
};

/** Anything finished faster than this was not typed by a person. */
const MIN_MS = 4000;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '');
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

/** Enquiries already delivered (id → reference) or being delivered right now (id → null). */
const seen = new Map<string, string | null>();

function validate(raw: unknown): { ok: true; e: Enquiry; bot: boolean } | { ok: false; message: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, message: 'Invalid request.' };
  const r = raw as Record<string, unknown>;
  const id = str(r.id, 80);
  if (!/^[\w-]{8,80}$/.test(id)) return { ok: false, message: 'Invalid request.' };
  const intent = str(r.intent, 40);
  if (!INTENTS[intent]) return { ok: false, message: 'Please tell me what brings you here.' };
  const services = Array.isArray(r.services) ? [...new Set(r.services.map((s) => str(s, 40)))].filter((s) => SERVICES[s]) : [];
  if (intent !== 'other' && !services.length) return { ok: false, message: 'Please choose what we’d be working on.' };
  const description = str(r.description, 5000);
  if (description.length < 10) return { ok: false, message: 'Please describe the project in a sentence or two.' };
  const stage = str(r.stage, 40);
  if (!STAGES[stage]) return { ok: false, message: 'Please say where you are with it.' };
  const timeline = str(r.timeline, 40);
  if (!TIMELINES[timeline]) return { ok: false, message: 'Please say when you’d like to start.' };
  const name = str(r.name, 120);
  if (name.length < 2) return { ok: false, message: 'Please add your name.' };
  const email = str(r.email, 200);
  if (!EMAIL_RE.test(email)) return { ok: false, message: 'Please add an email address I can reply to.' };
  const company = str(r.company, 160);
  const otherService = services.includes('other') ? str(r.otherService, 200) : '';
  const elapsed = typeof r.elapsed === 'number' ? r.elapsed : 0;
  return {
    ok: true,
    bot: !!str(r.website, 200) || elapsed < MIN_MS,
    e: { id, name, email, company: company || undefined, intent, services, otherService: otherService || undefined, description, stage, timeline },
  };
}

function fields(e: Enquiry, received: string): Array<[string, string]> {
  const services = e.services.map((s) => (s === 'other' && e.otherService ? `Other: ${e.otherService}` : SERVICES[s]));
  return [
    ['Name', e.name],
    ['Email', e.email],
    ...(e.company ? [['Company', e.company] as [string, string]] : []),
    ['Brings them here', INTENTS[e.intent]],
    ...(services.length ? [['Working on', services.join(', ')] as [string, string]] : []),
    ['Stage', STAGES[e.stage]],
    ['Timeline', TIMELINES[e.timeline]],
    ['Received', received],
  ];
}

function asText(e: Enquiry, reference: string, received: string) {
  return [
    `New project enquiry ${reference}`,
    '',
    ...fields(e, received).map(([k, v]) => `${k}: ${v}`),
    '',
    'About the project',
    e.description,
    '',
    `Reply to this email to answer ${e.name} directly.`,
  ].join('\n');
}

function asHtml(e: Enquiry, reference: string, received: string) {
  const rows = fields(e, received)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#77766f;font:12px/1.4 ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.06em;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;color:#171815;font:15px/1.5 -apple-system,Segoe UI,sans-serif">${k === 'Email' ? `<a href="mailto:${esc(v)}" style="color:#171815">${esc(v)}</a>` : esc(v)}</td></tr>`,
    )
    .join('');
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f5f3ec">
<div style="max-width:600px;margin:0 auto;background:#fbfaf6;border:1px solid #dcdad2;padding:28px">
<p style="margin:0 0 4px;color:#77766f;font:12px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase">Project enquiry ${esc(reference)}</p>
<h1 style="margin:0 0 20px;color:#171815;font:600 24px/1.2 -apple-system,Segoe UI,sans-serif">${esc(e.name)}${e.company ? ` · ${esc(e.company)}` : ''}</h1>
<table style="border-collapse:collapse;width:100%;border-top:1px solid #dcdad2;border-bottom:1px solid #dcdad2">${rows}</table>
<p style="margin:24px 0 8px;color:#77766f;font:12px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase">About the project</p>
<p style="margin:0;color:#171815;font:15px/1.6 -apple-system,Segoe UI,sans-serif;white-space:pre-wrap">${esc(e.description)}</p>
<p style="margin:28px 0 0;color:#77766f;font:13px/1.5 -apple-system,Segoe UI,sans-serif">Reply to this email to answer ${esc(e.name)} directly.</p>
</div></body></html>`;
}

async function deliver(e: Enquiry, reference: string, env: EnquiryEnv): Promise<boolean> {
  const received = new Date().toUTCString();
  const text = asText(e, reference, received);
  const first = e.services[0] ? SERVICES[e.services[0]] : INTENTS[e.intent];
  const subject = `New enquiry ${reference}: ${first} · ${e.name}`;
  const jobs: Array<Promise<boolean>> = [];
  const send = (what: string, p: Promise<Response>) =>
    p.then(
      async (r) => (r.ok ? true : (console.error(`[enquiry] ${what} answered`, r.status, (await r.text()).slice(0, 300)), false)),
      (err) => (console.error(`[enquiry] ${what} failed`, err), false),
    );
  if (env.RESEND_API_KEY && env.ENQUIRY_TO) {
    jobs.push(
      send(
        'email',
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `enquiry-${e.id}` },
          body: JSON.stringify({
            from: env.ENQUIRY_FROM || 'Sphelum <onboarding@resend.dev>',
            to: env.ENQUIRY_TO.split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            reply_to: e.email,
            subject,
            text,
            html: asHtml(e, reference, received),
          }),
          signal: AbortSignal.timeout(15_000),
        }),
      ),
    );
  }
  if (env.ENQUIRY_WEBHOOK_URL && /^https:\/\//i.test(env.ENQUIRY_WEBHOOK_URL)) {
    jobs.push(
      send(
        'webhook',
        fetch(env.ENQUIRY_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ reference, subject, received, ...e, _replyto: e.email, _subject: subject, message: text }),
          signal: AbortSignal.timeout(15_000),
        }),
      ),
    );
  }
  return (await Promise.all(jobs)).some(Boolean);
}

export async function handleEnquiry(req: Request, env: EnquiryEnv, ip = 'local'): Promise<Response> {
  if (req.method !== 'POST') return json(405, { error: 'method' });
  const raw = await req.text().catch(() => '');
  if (raw.length > 50_000) return json(413, { error: 'too_large', message: 'That enquiry is too long to send. Please shorten it.' });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: 'invalid', message: 'Invalid request.' });
  }
  const v = validate(body);
  if (!v.ok) return json(400, { error: 'invalid', message: v.message });
  const reference = `SPH-${v.e.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()}`;

  // The same enquiry again (a retry or a double click): delivered once.
  const prior = seen.get(v.e.id);
  if (prior) return json(200, { ok: true, reference: prior, duplicate: true });
  if (prior === null) return json(409, { error: 'in_progress', message: 'Your enquiry is already being sent.' });

  if (!(env.RESEND_API_KEY && env.ENQUIRY_TO) && !env.ENQUIRY_WEBHOOK_URL) return json(503, { error: 'not_configured' });
  // Bots are told nothing different, and nothing is sent.
  if (v.bot) return json(200, { ok: true, reference });
  if (limited(ip)) return json(429, { error: 'busy', message: 'Several enquiries came from here in a short time. Please wait a few minutes and try again.' });

  seen.set(v.e.id, null);
  if (!(await deliver(v.e, reference, env))) {
    seen.delete(v.e.id);
    return json(502, { error: 'delivery_failed', message: 'Your enquiry couldn’t be delivered just now. Nothing was sent. Please try again in a moment.' });
  }
  seen.set(v.e.id, reference);
  if (seen.size > 2000) seen.clear();
  return json(200, { ok: true, reference });
}
