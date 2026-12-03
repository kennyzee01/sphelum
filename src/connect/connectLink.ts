/**
 * The one way to open Let's connect. Any contact CTA on the page calls `openConnect()`;
 * the modal itself is rendered once, by the site navigation (site/SiteNav.tsx), so every
 * button opens the same modal with the same progress, and never a second copy.
 */
const listeners = new Set<() => void>();

export function openConnect() {
  listeners.forEach((open) => open());
}

/** For the modal's owner: called whenever a CTA asks for it. Returns the cleanup. */
export function onOpenConnect(open: () => void) {
  listeners.add(open);
  return () => {
    listeners.delete(open);
  };
}
