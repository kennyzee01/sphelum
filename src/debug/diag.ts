/**
 * TEMPORARY, development only: on-device diagnostics for the mobile rendering investigation.
 *
 * Open the dev server with ?diag (it stays on for the tab until ?diag=off). The page then reports
 * to the dev server (/__diag, written to .diag/<device>.jsonl by vite.config.ts) and shows a small
 * badge with the error count. Nothing here is ever part of a build: main.tsx only imports this
 * behind import.meta.env.DEV.
 *
 * What it records: errors and rejections, console errors and warnings, failed media, the viewport
 * and media queries, each section as it mounts, and every couple of seconds (and when scrolling
 * stops) what each section's box, visibility and painted content actually are, plus the state of
 * every ScrollTrigger.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const KEY = 'sphelum:diag';

export function maybeStartDiagnostics() {
  const param = new URLSearchParams(location.search).get('diag');
  try {
    if (param === 'off') sessionStorage.removeItem(KEY);
    else if (param !== null) sessionStorage.setItem(KEY, '1');
    if (!sessionStorage.getItem(KEY)) return;
  } catch {
    if (param === null || param === 'off') return;
  }
  start();
}

type Entry = Record<string, unknown> & { k: string };

function start() {
  const session = Math.random().toString(36).slice(2, 8);
  const t0 = performance.now();
  const queue: Entry[] = [];
  let errors = 0;

  const log = (k: string, data: Record<string, unknown> = {}) => {
    queue.push({ k, t: Math.round(performance.now() - t0), path: location.pathname, ...data });
  };
  const flush = () => {
    if (!queue.length) return;
    const body = JSON.stringify({ session, ua: navigator.userAgent, entries: queue.splice(0) });
    // sendBeacon survives the page being hidden or navigated away; fetch is the fallback.
    if (!navigator.sendBeacon?.('/__diag', new Blob([body], { type: 'text/plain' }))) {
      void fetch('/__diag', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  };
  setInterval(flush, 1000);
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());

  // --- Badge: the error count, on the device itself -------------------------------------------
  const badge = document.createElement('div');
  badge.style.cssText =
    'position:fixed;left:6px;bottom:6px;z-index:2147483647;padding:3px 6px;font:11px/1.2 ui-monospace,monospace;background:#0a0;color:#fff;border-radius:3px;pointer-events:none;opacity:.85';
  const setBadge = () => {
    badge.textContent = `diag ${session} · ${errors} err`;
    badge.style.background = errors ? '#c00' : '#0a0';
  };
  setBadge();
  const mountBadge = () => document.body.appendChild(badge);
  if (document.body) mountBadge();
  else addEventListener('DOMContentLoaded', mountBadge);

  // --- Errors -----------------------------------------------------------------------------------
  const error = (k: string, data: Record<string, unknown>) => {
    errors++;
    setBadge();
    log(k, data);
    flush();
  };
  addEventListener('error', (e) => {
    const t = e.target as HTMLElement | null;
    if (t && t !== (window as unknown as HTMLElement) && 'tagName' in t) {
      // A resource failed (capture phase): img, video, source, script, link.
      const src = (t as HTMLImageElement).currentSrc || (t as HTMLImageElement).src || (t as HTMLLinkElement).href;
      error('resource-error', { tag: t.tagName, src });
      return;
    }
    error('error', { msg: e.message, src: e.filename, line: e.lineno, col: e.colno, stack: String(e.error?.stack ?? '').slice(0, 1500) });
  }, true);
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason as Error | undefined;
    error('rejection', { msg: String(r?.message ?? r), stack: String(r?.stack ?? '').slice(0, 1500) });
  });
  for (const level of ['error', 'warn'] as const) {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      original(...args);
      const msg = args.map((a) => (a instanceof Error ? `${a.message}\n${a.stack}` : typeof a === 'string' ? a : safe(a))).join(' ').slice(0, 1500);
      if (level === 'error') error('console-error', { msg });
      else log('console-warn', { msg });
    };
  }
  // Media that fails or stalls (video errors don't bubble; capture them on the document).
  for (const type of ['error', 'stalled', 'abort'] as const) {
    document.addEventListener(type, (e) => {
      const v = e.target as HTMLVideoElement;
      if (v.tagName !== 'VIDEO') return;
      const data = { type, src: v.currentSrc || v.getAttribute('src'), code: v.error?.code, msg: v.error?.message };
      if (type === 'error') error('video', data);
      else log('video', data);
    }, true);
  }

  // --- Environment --------------------------------------------------------------------------------
  const mq = (q: string) => matchMedia(q).matches;
  log('env', {
    secure: isSecureContext,
    dpr: devicePixelRatio,
    inner: [innerWidth, innerHeight],
    client: [document.documentElement.clientWidth, document.documentElement.clientHeight],
    visual: visualViewport ? [visualViewport.width, visualViewport.height] : null,
    screen: [screen.width, screen.height],
    split: mq('(min-width: 1024px) and (min-height: 600px)'),
    reducedMotion: mq('(prefers-reduced-motion: reduce)'),
    coarse: mq('(pointer: coarse)'),
    hover: mq('(hover: hover)'),
    ric: typeof requestIdleCallback,
    io: typeof IntersectionObserver,
    ro: typeof ResizeObserver,
  });
  addEventListener('resize', () => log('resize', { inner: [innerWidth, innerHeight], visual: visualViewport && [visualViewport.width, visualViewport.height] }));
  addEventListener('orientationchange', () => log('orientation', { angle: screen.orientation?.angle }));

  // --- Sections mounting and unmounting ------------------------------------------------------------
  const SECTIONS = 'section, footer.footer, .wall-standalone, .preloader, .world-track, .film-strip';
  const name = (el: Element) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).split(' ')[0]}`;
  const watch = new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((n) => n instanceof Element && [n, ...n.querySelectorAll(SECTIONS)].forEach((el) => el.matches(SECTIONS) && log('mount', { el: name(el) })));
      r.removedNodes.forEach((n) => n instanceof Element && [n, ...n.querySelectorAll(SECTIONS)].forEach((el) => el.matches(SECTIONS) && log('unmount', { el: name(el) })));
    }
  });
  const observeRoot = () => watch.observe(document.body, { childList: true, subtree: true });
  if (document.body) observeRoot();
  else addEventListener('DOMContentLoaded', observeRoot);

  // --- Snapshots: what is actually on screen --------------------------------------------------------
  const snapshot = (why: string) => {
    const vh = innerHeight;
    const sections = [...document.querySelectorAll(SECTIONS)].map((el) => {
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      // The topmost element at the centre of the part of this section that is on screen.
      let hit: string | null = null;
      const top = Math.max(0, b.top);
      const bottom = Math.min(vh, b.bottom);
      if (bottom - top > 4) {
        const h = document.elementFromPoint(innerWidth / 2, (top + bottom) / 2);
        hit = h ? `${el.contains(h) ? 'in' : 'OVER'}:${name(h)}` : 'none';
      }
      // The first heading inside, and anything inside hidden by an animation start state.
      const heading = el.querySelector('h1, h2');
      const hcs = heading && getComputedStyle(heading);
      let hidden = 0;
      for (const c of el.querySelectorAll<HTMLElement>('[style*="opacity"], [style*="visibility"]')) {
        const s = c.style;
        if (s.visibility === 'hidden' || s.opacity === '0') hidden++;
      }
      return {
        el: name(el),
        top: Math.round(b.top + scrollY),
        h: Math.round(b.height),
        w: Math.round(b.width),
        vis: cs.visibility,
        op: cs.opacity,
        disp: cs.display,
        clip: cs.clipPath !== 'none' ? cs.clipPath : undefined,
        tf: cs.transform !== 'none' ? cs.transform : undefined,
        heading: hcs ? `${hcs.opacity}/${hcs.visibility}` : undefined,
        hidden: hidden || undefined,
        hit,
      };
    });
    const triggers = ScrollTrigger.getAll().map((st) => {
      const tr = st.trigger as Element | undefined;
      return { tr: tr ? name(tr) : '-', s: Math.round(st.start), e: Math.round(st.end), p: +st.progress.toFixed(2), on: st.isActive || undefined, pin: st.pin ? 1 : undefined };
    });
    const canvases = [...document.querySelectorAll('canvas')].map((c) => `${String(c.className).split(' ')[0]}:${c.width}x${c.height}`);
    const videos = [...document.querySelectorAll('video')].map((v) => `${(v.currentSrc || v.getAttribute('src') || '').split('/').pop()}:rs${v.readyState}${v.paused ? ':paused' : ''}${v.error ? ':ERR' + v.error.code : ''}`);
    log('snap', {
      why,
      y: Math.round(scrollY),
      docH: document.documentElement.scrollHeight,
      inner: [innerWidth, innerHeight],
      htmlOverflow: document.documentElement.style.overflow || getComputedStyle(document.documentElement).overflowY,
      bodyOverflow: getComputedStyle(document.body).overflowY,
      sections,
      triggers,
      canvases,
      videos,
    });
  };
  setInterval(() => snapshot('tick'), 2500);
  let scrollTimer = 0;
  addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => snapshot('scroll-end'), 250);
  }, { passive: true });
  addEventListener('load', () => snapshot('load'));
  ScrollTrigger.addEventListener('refresh', () => log('st-refresh', { count: ScrollTrigger.getAll().length, docH: document.documentElement.scrollHeight }));

  log('start', { url: location.href });
  flush();
}

function safe(v: unknown) {
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}
