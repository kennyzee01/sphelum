import { useSyncExternalStore } from 'react';

/**
 * The site's two kinds of page: the portfolio at / and a case study at /work/<slug>.
 * A few lines of History API instead of a router library. Same-origin links to either are
 * caught here and change the page without a reload, so coming back from a case study
 * doesn't replay the preloader. In production, vercel.json serves index.html for /work/*.
 */

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  window.addEventListener('popstate', l);
  return () => {
    listeners.delete(l);
    window.removeEventListener('popstate', l);
  };
};

export const usePath = () => useSyncExternalStore(subscribe, () => location.pathname);

/** The slug of the case study at `path`, if it is one. */
export const caseSlug = (path: string) => /^\/work\/([a-z0-9-]+)\/?$/.exec(path)?.[1];

export function navigate(to: string) {
  if (to === location.pathname + location.search + location.hash) return;
  history.pushState(null, '', to);
  emit();
}

/** Plain clicks on links to / or /work/<slug> navigate in place. */
export function interceptLinks() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname !== '/' && !caseSlug(url.pathname) && !/^\/admin(\/|$)/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    navigate(url.pathname + url.search + url.hash);
  });
}
