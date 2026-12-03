import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { onLayoutResize } from '../design/layout';
import { prefersReducedMotion } from '../design/motion';
import { TILE } from '../hero/game/sprites';
import { applySprites, Runner } from '../journey/runner';
import { powerUps, powerUpsIntro, type PowerUp } from './content';
import { getItems } from './sprites';
import './powerups.css';

gsap.registerPlugin(ScrollTrigger);

/** Walk cycle: one step per this many art pixels travelled. */
const STRIDE = 5;
/** How fast he runs to a block, in px per second (the run never takes longer than MAX_RUN). */
const RUN_SPEED = 1100;
const MAX_RUN = 0.7;

const WIDE_QUERY = '(min-width: 1024px)';

const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={back ? { scale: '-1 1' } : undefined}>
    <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
  </svg>
);

/**
 * Expertise, as an underground bonus room beneath World 1's ground. The pipe he goes down
 * at the flagpole comes through the ceiling here. As the room scrolls in, four ceiling
 * bricks drop and turn into ? blocks; once it settles, a power-up rises out of each and he
 * drops out of the pipe. Choosing one sends him to bump its block: the item powers up,
 * the room takes its light, and the column on the left becomes its detail.
 */
export default function PowerUps() {
  const section = useRef<HTMLElement>(null);
  const runnerEl = useRef<HTMLCanvasElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fetch = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const items = getItems();

  useLayoutEffect(() => {
    const sec = section.current!;
    const runner = new Runner(runnerEl.current!);
    applySprites(sec);
    const reduced = prefersReducedMotion();
    const blocks = [...sec.querySelectorAll<HTMLElement>('[data-block]')];
    const drops = [...sec.querySelectorAll<HTMLElement>('[data-drop]')];
    const itemEls = [...sec.querySelectorAll<HTMLElement>('[data-item]')];
    const pipe = sec.querySelector<HTMLElement>('[data-pipe-down]')!;
    const floor = sec.querySelector<HTMLElement>('[data-floor]')!;

    let ctx: gsap.Context | null = null;
    let tl: gsap.core.Timeline | null = null;
    let fall: gsap.core.Timeline | null = null;
    const mario = { x: 0, lift: 0 };
    let p = 2;
    let T = TILE * p;
    let here = false; // he is in the room

    const place = () => {
      runner.canvas.style.transform = `translate3d(${mario.x}px, ${floor.offsetTop - runner.h * p - mario.lift}px, 0)`;
    };
    const rel = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = sec.getBoundingClientRect();
      return { left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height };
    };
    const restX = () => {
      const wide = window.matchMedia(WIDE_QUERY).matches;
      const pr = rel(pipe);
      return wide ? pr.left + pr.width / 2 - (runner.w * p) / 2 : sec.clientWidth - runner.w * p - T * 1.5;
    };

    const build = () => {
      ctx?.revert();
      tl?.kill();
      const wide = window.matchMedia(WIDE_QUERY).matches;
      // The journey's scale when wide (3 on tall screens); tablets get the larger scale too.
      p = (wide && window.innerHeight >= 1000) || (!wide && window.innerWidth >= 768) ? 3 : 2;
      T = TILE * p;
      sec.style.setProperty('--tile', `${T}px`);
      runner.setScale(p);
      runner.draw('idle', 'left');

      ctx = gsap.context(() => {
        if (reduced) {
          here = true;
          mario.x = restX();
          mario.lift = 0;
          runner.canvas.style.visibility = 'visible';
          sec.dataset.items = '';
          place();
          return;
        }
        if (!here) gsap.set(itemEls, { autoAlpha: 0 });

        // The ground gives way: ceiling bricks drop out, one after another, and turn into
        // ? blocks as they reach their places, the labels last. Scrubbed, so it runs backwards
        // too: from the room's top entering the screen to its top 20% down (where he arrives).
        // Measured live on each scroll, not from positions cached in advance: on iPhone those
        // went stale, the fall never ran, and the blocks and the first label (the only one its
        // staggered fade had hidden yet) stayed missing. Once he has arrived, it is complete.
        const ceiling = sec.querySelector<HTMLElement>('[data-ceiling]')!;
        const f = (fall = gsap.timeline({ paused: true }));
        f.fromTo(ceiling, { '--under': 0 }, { '--under': 1, duration: 1, ease: 'none' }, 0);
        drops.forEach((el, i) => {
          f.fromTo(
            el,
            { y: () => rel(ceiling).top + rel(ceiling).height - T - (rel(el).top - (gsap.getProperty(el, 'y') as number)) },
            { y: 0, duration: 0.55, ease: 'power2.in' },
            0.2 + i * 0.1,
          );
          f.fromTo(el.querySelector('[data-brick]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08, ease: 'none' }, 0.72 + i * 0.1);
        });
        f.fromTo(sec.querySelectorAll('[data-label]'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.2, stagger: 0.05 }, 1.05);
        f.progress(here ? 1 : fallAt(), true);
        window.addEventListener('scroll', scrubFall, { passive: true });
        return () => window.removeEventListener('scroll', scrubFall);

      }, sec);
      if (!here) runner.canvas.style.visibility = 'hidden';
      else {
        mario.x = restX();
        place();
      }
    };

    /** How far the fall has come, from where the room is on screen right now. */
    const fallAt = () => {
      const top = sec.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * 0.8)));
    };
    const scrubFall = () => {
      if (fall) gsap.to(fall, { progress: here ? 1 : fallAt(), duration: 0.5, ease: 'power3', overwrite: true });
    };

    const arrive = () => {
      tl?.kill();
      here = true;
      scrubFall();
      const wide = window.matchMedia(WIDE_QUERY).matches;
      const pr = rel(pipe);
      const mouth = floor.offsetTop - (pr.top + pr.height);
      runner.canvas.style.visibility = 'visible';
      tl = gsap.timeline({ onUpdate: place });
      tl.set(sec, { attr: { 'data-items': '' } });
      tl.fromTo(itemEls, { y: T * 1.6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.09, ease: 'back.out(1.6)' }, 0);
      if (wide) {
        // Out of the pipe and down to the floor.
        mario.x = restX();
        tl.call(() => runner.draw('jump', 'left'), [], 0.15);
        tl.fromTo(mario, { lift: mouth }, { lift: 0, duration: Math.min(0.75, 0.25 + mouth / 1400), ease: 'power2.in' }, 0.15);
        tl.call(() => runner.draw('idle', 'left'));
      } else {
        // In from the side.
        walk(tl, -runner.w * p, restX(), 0.1);
        tl.call(() => runner.draw('idle', 'left'));
      }
    };

    const leave = () => {
      tl?.kill();
      here = false;
      scrubFall();
      runner.canvas.style.visibility = 'hidden';
      delete sec.dataset.items;
      gsap.set(itemEls, { autoAlpha: 0 });
      setActive(null);
    };

    /** Adds a run from `from` to `to` to a timeline, the walk cycle following distance. */
    const walk = (t: gsap.core.Timeline, from: number, to: number, at?: number) => {
      const facing = to < from ? 'left' : 'right';
      const duration = Math.min(MAX_RUN, Math.abs(to - from) / RUN_SPEED);
      t.fromTo(
        mario,
        { x: from },
        {
          x: to,
          duration,
          ease: 'power1.inOut',
          onUpdate: () => runner.draw(Math.floor(mario.x / (STRIDE * p)) % 2 ? 'walkA' : 'walkB', facing),
        },
        at,
      );
    };

    // Choosing a power-up: he runs under its block and hops up to bump it.
    fetch.current = (i: number) => {
      const block = blocks[i];
      if (reduced || !here) {
        setActive(i);
        setBurst((b) => b + 1);
        return;
      }
      tl?.kill();
      const br = rel(block);
      const target = br.left + br.width / 2 - (runner.w * p) / 2;
      const reach = floor.offsetTop - (br.top + br.height) - runner.h * p + p * 2;
      tl = gsap.timeline({ onUpdate: place });
      if (mario.lift > 0) tl.to(mario, { lift: 0, duration: 0.15, ease: 'power2.in' });
      if (Math.abs(target - mario.x) > 2) walk(tl, mario.x, target);
      tl.call(() => runner.draw('jump'));
      tl.to(mario, { lift: Math.max(T * 0.5, reach), duration: 0.16 + reach / 2200, ease: 'power2.out' });
      tl.call(() => {
        gsap.fromTo(block, { y: 0 }, { y: -T * 0.3, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' });
        setActive(i);
        setBurst((b) => b + 1);
      });
      tl.to(mario, { lift: 0, duration: 0.18 + reach / 2000, ease: 'power2.in' });
      tl.call(() => runner.draw('idle'));
    };

    build();

    // Once the room settles (its top 20% down the screen): the power-ups rise out of their
    // blocks and he arrives; back above that line, the room resets. Watched by the browser's
    // own observer, not by scroll positions measured in advance: on iPhone those went stale
    // and the power-ups stayed hidden until Safari re-measured (leaving and returning to it).
    // The observed area reaches far above the screen, so a fling past still counts.
    const room = reduced
      ? null
      : new IntersectionObserver(
          ([e]) => {
            if (e.isIntersecting && !here) arrive();
            else if (!e.isIntersecting && here) leave();
          },
          { rootMargin: '1000000px 0px -80% 0px' },
        );
    room?.observe(sec);

    const stopResize = onLayoutResize(() => {
      build();
      ScrollTrigger.refresh();
    });
    return () => {
      stopResize();
      room?.disconnect();
      ctx?.revert();
      tl?.kill();
    };
  }, []);

  // Escape returns to the four power-ups.
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // On narrow screens the detail sits above the blocks: bring it into view.
  useEffect(() => {
    if (active === null || window.matchMedia(WIDE_QUERY).matches) return;
    const el = panelRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [active]);

  const close = () => {
    const was = active;
    setActive(null);
    if (was !== null) section.current?.querySelectorAll<HTMLElement>('.powerup')[was]?.focus({ preventScroll: true });
  };

  const current = active === null ? null : powerUps[active];

  return (
    <section
      ref={section}
      className="powerups"
      aria-labelledby="powerups-title"
      data-active={current?.id}
      style={current ? ({ '--light': current.colour, '--light-x': `${blockX(active!)}%` } as CSSProperties) : undefined}
    >
      <div className="powerups__ceiling" data-ceiling aria-hidden="true">
        <span className="powerups__pipe" data-pipe-down />
      </div>

      <div className="powerups__body">
        <div className="powerups__column">
          <header className="powerups__intro" hidden={current !== null}>
            <p className="c-meta powerups__eyebrow">{powerUpsIntro.eyebrow}</p>
            <h2 id="powerups-title" className="powerups__title">
              {powerUpsIntro.title.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <p className="powerups__lead">{powerUpsIntro.lead}</p>
          </header>

          {current && (
            <div ref={panelRef} key={current.id} id="powerup-detail" className="powerups__panel" role="region" aria-label={current.name}>
              <Detail powerUp={current} image={items[current.id]} onBack={close} />
            </div>
          )}
        </div>

        <div className="powerups__arena">
          <span className="powerups__light" aria-hidden="true" />
          <ul className="powerups__list" aria-label="Power-ups">
            {powerUps.map((pu, i) => (
              <li key={pu.id} style={{ '--x': `${blockX(i)}%`, '--h': pu.height, '--c': pu.colour } as CSSProperties}>
                <button
                  type="button"
                  className="powerup"
                  aria-expanded={active === i}
                  aria-controls={active === i ? 'powerup-detail' : undefined}
                  data-on={active === i || undefined}
                  onClick={() => (active === i ? close() : fetch.current(i))}
                >
                  <span className="powerup__item" data-item>
                    <img src={items[pu.id]} alt="" width="16" height="16" />
                    {active === i && <Burst key={burst} />}
                  </span>
                  <span className="powerup__drop" data-drop>
                    <span className="powerup__block" data-block>
                      <span className="powerup__brick" data-brick />
                    </span>
                  </span>
                  <span className="powerup__label" data-label>
                    <span className="powerup__number">
                      {pu.number} · {pu.item}
                    </span>
                    <span className="powerup__name">{pu.name}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="powerups__floor" data-floor aria-hidden="true" />
      <canvas ref={runnerEl} className="powerups__runner" aria-hidden="true" />
    </section>
  );
}

/** Where each block hangs across the arena, in % of its width. */
const blockX = (i: number) => 12.5 + i * 25;

/** Pixel sparks thrown off when a power-up is collected. */
function Burst() {
  return (
    <span className="powerup__burst" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} style={{ '--a': `${i * 45}deg` } as CSSProperties} />
      ))}
    </span>
  );
}

function Detail({ powerUp: pu, image, onBack }: { powerUp: PowerUp; image: string; onBack: () => void }) {
  return (
    <article className="powerup-detail" style={{ '--c': pu.colour } as CSSProperties}>
      <p className="powerup-detail__eyebrow c-meta">
        <img src={image} alt="" width="16" height="16" />
        Power-up {pu.number} · {pu.item}
      </p>
      <h3 className="powerup-detail__name">{pu.name}</h3>
      <ul className="powerup-detail__skills" aria-label="Abilities">
        {pu.skills.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="powerup-detail__summary">{pu.summary}</p>

      {(pu.process || pu.tools) && (
        <div className="powerup-detail__grid">
          {pu.process && (
            <section className="powerup-detail__approach">
              <h4 className="powerup-detail__label">Process</h4>
              <ol className="powerup-detail__steps">
                {pu.process.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </section>
          )}

          {pu.tools && (
            <section>
              <h4 className="powerup-detail__label">Tools</h4>
              <p className="powerup-detail__tools">{pu.tools.join(' · ')}</p>
            </section>
          )}
        </div>
      )}

      <button type="button" className="powerup-detail__back" onClick={onBack}>
        <span className="powerup-detail__key">
          <Arrow back />
        </span>
        All power-ups
      </button>
    </article>
  );
}
