import { copy } from '../cms/copy';
import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { metrics } from './content';

/** Placeholders (metrics without a verified figure) show, flagged, in development only. */
const shownMetrics = metrics.filter((m) => m.figure !== null || import.meta.env.DEV);

/**
 * Below the wall, the ground gives way to night: the wall's name and its figures. The
 * closing statement follows as the first panel of the case study journey (Closing.tsx).
 */
export function WallStory() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    // The heading rises, then the figures one after another, as soon as the story enters the
    // screen. It plays once and stays: driven by the browser's own observer, not by scroll
    // positions measured in advance, so it can't wait on a stale trigger or hide again.
    let observer: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.from('[data-rise]', { y: 28, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0).from(
        '[data-metric]',
        { y: 24, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12 },
        0.25,
      );
      observer = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
          observer!.disconnect();
          // Already scrolled past (a jump down the page): shown at once.
          if (e.boundingClientRect.bottom < 0) tl.progress(1);
          else tl.play();
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      observer.observe(root.current!);
    }, root);
    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="wall-story">
      <header className="wall-fame">
        <h2 id="wall-title" className="wall-fame__title" data-rise>
          <span className="wall-ink">{copy.wall.title}</span>
        </h2>
        <dl className="wall-metrics" data-metrics>
          {shownMetrics.map((m) => (
            <div key={m.label} className="wall-metric" data-metric data-placeholder={m.figure === null || undefined}>
              <dt className="wall-metric__label">{m.label}</dt>
              <dd className="wall-metric__figure">{m.figure ?? '—'}</dd>
              {m.figure === null ? (
                <dd className="wall-metric__note">Placeholder · add the figure in src/wall/content.ts</dd>
              ) : (
                m.note && <dd className="wall-metric__note">{m.note}</dd>
              )}
            </div>
          ))}
        </dl>
      </header>

    </div>
  );
}
