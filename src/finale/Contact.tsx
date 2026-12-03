import { copy } from '../cms/copy';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { onLayoutResize } from '../design/layout';
import { prefersReducedMotion } from '../design/motion';
import { getAtlas, TILE } from '../hero/game/sprites';
import { applySprites, Runner } from '../journey/runner';
import { openConnect } from '../connect/connectLink';
import { email, showPlaceholders, socials } from '../site/contact';
import { CASTLE_H, CASTLE_W, DOOR, getCastle } from './castle';
import './finale.css';

gsap.registerPlugin(ScrollTrigger);

/** Walk cycle: one step per this many art pixels travelled. */
const STRIDE = 5;

const Arrow = () => (
  <svg className="c-block-btn__icon" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
  </svg>
);

/** The pixel scale of the scene: the castle is the destination, so it is given room. */
const pixelScale = () => (window.innerWidth >= 1280 && window.innerHeight >= 860 ? 4 : window.innerWidth >= 768 ? 3 : 2);

/**
 * Contact: the destination. Morning over the end of the road, a castle on the right. As the
 * section scrolls in he walks to the castle door and goes in; the doorway warms and the
 * castle's flag goes up (scrubbed, so it runs backwards too). The words sit on the left.
 */
export default function Contact() {
  const section = useRef<HTMLElement>(null);
  const castleRef = useRef<HTMLDivElement>(null);
  const castleCanvas = useRef<HTMLCanvasElement>(null);
  const runnerEl = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const sec = section.current!;
    const castleEl = castleRef.current!;
    const runner = new Runner(runnerEl.current!);
    applySprites(sec);
    sec.style.setProperty('--sprite-cloud', `url(${getAtlas().cloudFar.toDataURL()})`);

    const art = getCastle();
    const cc = castleCanvas.current!;
    cc.width = CASTLE_W;
    cc.height = CASTLE_H;
    cc.getContext('2d')!.drawImage(art, 0, 0);

    const reduced = prefersReducedMotion();
    let ctx: gsap.Context | null = null;

    const build = () => {
      ctx?.revert();
      const p = pixelScale();
      sec.style.setProperty('--px', `${p}`);
      sec.style.setProperty('--tile', `${TILE * p}px`);
      runner.setScale(p);

      const scene = runner.canvas.parentElement!;
      const groundTop = scene.clientHeight - TILE * p * 2;
      const doorCentre = castleEl.offsetLeft + (DOOR.x + DOOR.w / 2) * p;
      const atDoor = doorCentre - (runner.w * p) / 2;
      const start = -runner.w * p;

      const render = (t: number) => {
        // 0 → 0.72 the walk; a pause at the door; 0.84 → 0.94 he goes in; then the flag.
        const walk = Math.min(1, t / 0.72);
        const x = start + (atDoor - start) * (1 - (1 - walk) ** 1.6);
        if (walk < 1) runner.draw(Math.floor(x / (STRIDE * p)) % 2 ? 'walkA' : 'walkB', 'right');
        else runner.draw('idle', 'right');
        runner.canvas.style.transform = `translate3d(${x}px, ${groundTop - runner.h * p}px, 0)`;
        runner.canvas.style.opacity = `${1 - Math.min(1, Math.max(0, (t - 0.84) / 0.1))}`;
        sec.style.setProperty('--lit', `${Math.min(1, Math.max(0, (t - 0.8) / 0.12))}`);
        sec.style.setProperty('--raise', `${Math.min(1, Math.max(0, (t - 0.9) / 0.1))}`);
      };

      if (reduced) {
        // Still: he has arrived at the door, the doorway lit and the flag up.
        render(0.8);
        sec.style.setProperty('--lit', '1');
        sec.style.setProperty('--raise', '1');
        return;
      }

      const state = { t: 0 };
      ctx = gsap.context(() => {
        gsap.to(state, {
          t: 1,
          ease: 'none',
          onUpdate: () => render(state.t),
          scrollTrigger: { trigger: sec, start: 'top 70%', end: 'bottom bottom', scrub: 0.6 },
        });
      }, sec);
      render(state.t);
    };

    build();
    const stopResize = onLayoutResize(() => {
      build();
      ScrollTrigger.refresh();
    });
    return () => {
      stopResize();
      ctx?.revert();
    };
  }, []);

  const links = socials.filter((s) => s.href || showPlaceholders);

  return (
    <section ref={section} className="contact" aria-labelledby="contact-title">
      <div className="contact__sky" aria-hidden="true">
        <span className="contact__cloud" />
        <span className="contact__cloud" />
        <span className="contact__ridge" />
      </div>

      <div className="contact__content">
        <p className="c-meta contact__eyebrow">{copy.contact.eyebrow}</p>
        <h2 id="contact-title" className="contact__title finale-ink">
          {copy.contact.title.map((part) => (
            <span key={part}>{part}</span>
          ))}
        </h2>
        <p className="contact__support">{copy.contact.support}</p>
        <div className="contact__actions">
          <button type="button" className="c-block-btn c-block-btn--accent contact__cta" aria-haspopup="dialog" onClick={openConnect}>
            {copy.contact.cta}
            <Arrow />
          </button>
          <ul className="contact__links" aria-label="Other ways to reach me">
            <li>
              <a href={`mailto:${email}`}>
                <span className="contact__link-label">Email</span>
                {email}
              </a>
            </li>
            {links.map((s) =>
              s.href ? (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    <span className="contact__link-label">{s.label}</span>
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </li>
              ) : (
                <li key={s.label} className="contact__placeholder">
                  <span className="contact__link-label">{s.label}</span>[{s.label} URL]
                </li>
              ),
            )}
          </ul>
        </div>
      </div>

      <div className="contact__scene" aria-hidden="true">
        <div ref={castleRef} className="contact__castle">
          <span className="contact__doorway" />
          <canvas ref={castleCanvas} className="contact__castle-art" />
          <span className="contact__flag">
            <span className="contact__pennant" />
          </span>
        </div>
        <div className="contact__ground" />
        <canvas ref={runnerEl} className="contact__runner" />
      </div>
    </section>
  );
}
