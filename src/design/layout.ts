/**
 * Keeping scroll-driven sections in step with the page's real layout.
 *
 * ScrollTrigger measures where its triggers sit once, and again only on load and on resize.
 * Anything that moves content afterwards (a display face arriving late on a slow network and
 * re-breaking a headline, a section mounting, an image settling) leaves every trigger below it
 * pointing at where things used to be: animations then fire early, late, or with the content still
 * hidden. These helpers close that gap.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Calls `cb` (debounced) when the viewport changes in a way that matters for layout: its width, or
 * its height by more than a quarter. Mobile browsers fire `resize` each time the address bar shows
 * or hides while scrolling; rebuilding scenes and re-measuring every trigger then, mid-scroll, is
 * wasted work and visible jank. This is the rule ScrollTrigger applies to itself on touch screens.
 */
export function onLayoutResize(cb: () => void, delay = 150) {
  let width = window.innerWidth;
  let height = window.innerHeight;
  let timer = 0;
  const onResize = () => {
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) <= height * 0.25) return;
    width = window.innerWidth;
    height = window.innerHeight;
    clearTimeout(timer);
    timer = window.setTimeout(cb, delay);
  };
  window.addEventListener('resize', onResize);
  return () => {
    window.removeEventListener('resize', onResize);
    clearTimeout(timer);
  };
}

/** A trigger's place in the document, from layout offsets: unlike its box, not moved by its own animation. */
function docTop(el: HTMLElement) {
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
  return top;
}

/** What each trigger is measured against: a pinned element moves while pinned, its spacer doesn't. */
const anchor = (st: ScrollTrigger) => ((st.pin ? st.pin.parentElement : st.trigger) as HTMLElement | null) ?? null;

/**
 * Keeps every ScrollTrigger on the page true to the layout, and keeps content from depending on
 * them. Returns a cleanup.
 *
 * Triggers are measured once; anything that moves content afterwards (a display face arriving
 * late, a lazy image, sections mounting below in their own time) leaves them pointing at old
 * places, so reveals wait for a scroll position the visitor has already passed: on a phone, whole
 * sections stayed hidden, differently on every load as things arrived in a different order.
 *
 * - The content's height (#root; the body's own is fixed at 100%) and font loads re-measure.
 * - When scrolling stops, any trigger whose element has moved since the last measure re-measures.
 * - When scrolling stops, an entrance (a played, not scrubbed, animation) whose element is already
 *   on screen but hasn't run is finished: content never waits on a trigger to exist.
 */
export function followLayout(root: HTMLElement = document.getElementById('root') ?? document.body) {
  let last = root.offsetHeight;
  let tops = new Map<ScrollTrigger, number>();
  let timer = 0;
  const refresh = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  // After every refresh (ours or ScrollTrigger's own), the new baseline.
  const settled = () => {
    last = root.offsetHeight;
    tops = new Map();
    for (const st of ScrollTrigger.getAll()) {
      const el = anchor(st);
      if (el) tops.set(st, docTop(el));
    }
    // And whatever is already on screen shows, scrolled or not.
    watch();
    requestAnimationFrame(() => check());
  };
  const check = () => {
    let moved = false;
    for (const st of ScrollTrigger.getAll()) {
      const el = anchor(st);
      if (!el?.isConnected) continue;
      const was = tops.get(st);
      if (was === undefined || Math.abs(docTop(el) - was) > 2) moved = true;
      const anim = st.animation;
      if (!anim) continue;
      const box = el.getBoundingClientRect();
      if (st.vars.scrub) {
        // Only scenes driven by the page's own scroll: not those inside a horizontal track.
        if (st.vars.containerAnimation || (st.scroller as unknown) !== window) continue;
        // A scrubbed scene left behind by missed scroll events (iOS momentum) is put where
        // the page's real scroll position says it should be.
        const at = Math.min(1, Math.max(0, (scrollY - st.start) / (st.end - st.start || 1)));
        if (Math.abs(at - st.progress) > 0.02) {
          ScrollTrigger.update();
          if (Math.abs(at - st.progress) > 0.02) anim.progress(at);
        }
      } else if (anim.progress() < 1 && !anim.isActive() && box.top < innerHeight * 0.85) {
        // Passed already: shown as it ends. On screen: the entrance plays, a little late.
        if (box.bottom < 0) anim.progress(1);
        else anim.play();
      }
    }
    if (moved) refresh();
  };
  // The browser's own observer, not ScrollTrigger's cached positions nor window scroll
  // events: whenever any trigger's element comes into or out of view, the check runs. On
  // iPhone, whole sections stayed hidden when neither of those fired as expected.
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver(() => requestAnimationFrame(check));
  const watch = () => {
    for (const st of ScrollTrigger.getAll()) {
      const el = anchor(st);
      if (el && !seen.has(el)) {
        seen.add(el);
        io.observe(el);
      }
    }
  };
  const sweep = window.setInterval(watch, 1000);
  const ro = new ResizeObserver(() => {
    if (Math.abs(root.offsetHeight - last) > 1) refresh();
  });
  let idle = 0;
  const onScroll = () => {
    clearTimeout(idle);
    idle = window.setTimeout(check, 180);
  };
  ScrollTrigger.addEventListener('refresh', settled);
  settled();
  ro.observe(root);
  document.fonts?.addEventListener('loadingdone', refresh);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('load', refresh);
  return () => {
    ro.disconnect();
    io.disconnect();
    clearInterval(sweep);
    ScrollTrigger.removeEventListener('refresh', settled);
    document.fonts?.removeEventListener('loadingdone', refresh);
    removeEventListener('scroll', onScroll);
    removeEventListener('load', refresh);
    clearTimeout(timer);
    clearTimeout(idle);
  };
}
