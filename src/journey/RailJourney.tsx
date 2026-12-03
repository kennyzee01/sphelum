import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { TILE } from '../hero/game/sprites';
import { Closing } from '../wall/Closing';
import { CaseLevel, JourneyTitle } from './CaseLevel';
import { caseStudies, levelName } from './content';
import { applySprites, Runner } from './runner';

const STRIDE = 5;

/**
 * The journey on smaller screens, and wherever motion is reduced: the closing statement
 * as it is, then the levels in a rail you swipe (or scroll, or step with the buttons)
 * natively, one level at a time. Below it the character walks a strip of ground as the
 * rail moves, marking how far along you are; with reduced motion he just stands at that
 * point.
 */
export function RailJourney() {
  const section = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const runnerEl = useRef<HTMLCanvasElement>(null);
  const [level, setLevel] = useState(0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    const r = rail.current!;
    const g = strip.current!;
    const runner = new Runner(runnerEl.current!);
    applySprites(section.current!);
    const scale = 2;
    runner.setScale(scale);
    runner.draw('idle', 'right');

    let last = r.scrollLeft;
    let idle = 0;
    const update = () => {
      const max = r.scrollWidth - r.clientWidth;
      const p = max > 0 ? r.scrollLeft / max : 0;
      const room = g.clientWidth - runner.w * scale;
      const x = p * room;
      runner.canvas.style.transform = `translate3d(${x}px, 0, 0)`;
      const dx = r.scrollLeft - last;
      last = r.scrollLeft;
      if (!reduced && Math.abs(dx) > 0.5) {
        runner.draw(Math.floor(x / (STRIDE * scale)) % 2 ? 'walkA' : 'walkB', dx > 0 ? 'right' : 'left');
        clearTimeout(idle);
        idle = window.setTimeout(() => runner.draw('idle'), 140);
      }
      setLevel(Math.round(p * (caseStudies.length - 1)));
    };
    update();
    r.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(r);
    return () => {
      r.removeEventListener('scroll', update);
      ro.disconnect();
      clearTimeout(idle);
    };
  }, [reduced]);

  // Other sections (the power-ups' related work) can send the visitor to a level.
  useEffect(() => {
    const onGoto = (e: Event) => {
      const lv = (e as CustomEvent<number>).detail;
      const r = rail.current!;
      // Centred when it fits; on a phone the level is taller than the screen, so its work leads.
      const fits = r.offsetHeight < window.innerHeight * 0.8;
      r.scrollIntoView({ block: fits ? 'center' : 'start', behavior: reduced ? 'auto' : 'smooth' });
      step(lv);
    };
    window.addEventListener('journey:goto', onGoto);
    return () => window.removeEventListener('journey:goto', onGoto);
  });

  const step = (to: number) => {
    const r = rail.current!;
    const el = r.querySelectorAll<HTMLElement>('[data-case]')[to];
    if (el) r.scrollTo({ left: el.offsetLeft - r.offsetLeft - parseFloat(getComputedStyle(r).paddingLeft), behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={section} className="journey journey--rail" aria-labelledby="journey-title" style={{ '--tile': `${TILE * 2}px` } as CSSProperties}>
      <div className="journey__closing">
        <Closing />
      </div>
      <div className="journey__rail-head">
        <JourneyTitle />
      </div>

      <div ref={rail} className="journey-rail" role="region" aria-label="Case studies" tabIndex={0}>
        {caseStudies.map((s, i) => (
          <CaseLevel key={s.slug} study={s} index={i} />
        ))}
      </div>

      <div className="journey-rail__ground" aria-hidden="true">
        <div ref={strip} className="journey-rail__path">
          <canvas ref={runnerEl} className="journey-rail__runner" />
        </div>
      </div>

      <div className="journey-rail__controls">
        <button type="button" className="journey-rail__step" onClick={() => step(level - 1)} disabled={level === 0} aria-label="Previous level">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M12 6H5V3H3v2H2v1H1v2h1v1h1v2h2V8h7z" fill="currentColor" />
          </svg>
        </button>
        <p className="journey-rail__count" aria-live="polite">
          Level {levelName(level)} <span>/ {levelName(caseStudies.length - 1)}</span>
        </p>
        <button
          type="button"
          className="journey-rail__step"
          onClick={() => step(level + 1)}
          disabled={level === caseStudies.length - 1}
          aria-label="Next level"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </section>
  );
}
