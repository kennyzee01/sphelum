import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { openConnect } from '../connect/connectLink';
import { prefersReducedMotion } from '../design/motion';
import { closing } from './content';
import { JumpingStop } from './JumpingStop';
import './wall.css';


/**
 * The closing statement and the way to get in touch. It ends the Wall of Fame and opens
 * the case study journey: on desktop it is the journey's first panel (src/journey).
 */
export function Closing() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    // The lines step up into place one after another, like blocks being stacked, and the
    // paragraph and the button rise with them: all three as the statement enters the screen.
    // The full stop and the character take it from there (JumpingStop). It plays once and
    // stays, driven by the browser's own observer rather than scroll positions measured in
    // advance (on iPhone those went stale, and the paragraph and button stayed hidden).
    let observer: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tl.from('[data-closing-line]', { yPercent: 60, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 }, 0).from(
        '[data-closing-rise]',
        { y: 28, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 },
        0.2,
      );
      observer = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          observer!.disconnect();
          // Already scrolled past (a jump down the page): shown at once.
          if (e.boundingClientRect.bottom < 0) tl.progress(1);
          else tl.play();
        },
        { rootMargin: '1000000px 0px -12% 0px' },
      );
      observer.observe(root.current!);
    }, root);
    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  const last = closing.lines.length - 1;

  return (
    <div ref={root} className="wall-closing" data-closing>
      {/* Named in full here: hidden text inside would be painted by the clipped paper ink. */}
      <h2 className="wall-closing__title" aria-label={`${closing.lines.join(' ')}.`}>
        {closing.lines.map((line, i) => (
          <span key={line} className="wall-closing__line" data-closing-line>
            <span className="wall-ink">{line}</span>
            {i === last && <JumpingStop />}
          </span>
        ))}
      </h2>
      <div className="wall-closing__footer">
        <p className="wall-closing__support" data-closing-rise>
          {closing.support}
        </p>
        <div className="wall-closing__cta" data-closing-rise>
          <button type="button" className="c-block-btn c-block-btn--accent" aria-haspopup="dialog" onClick={openConnect}>
            {closing.cta.label}
            <svg className="c-block-btn__icon" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
