import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { TILE } from '../hero/game/sprites';
import { Closing } from '../wall/Closing';
import { CaseLevel, JourneyTitle, WorldClear } from './CaseLevel';
import { caseStudies, levelName } from './content';
import { applySprites, Runner } from './runner';

gsap.registerPlugin(ScrollTrigger);

/*
 * Scroll plan (in px of scroll; travel is 1:1 with the camera, so scrolling feels native):
 *   rest      the closing statement settles before anything moves
 *   leap      the camera pans right; the character leaps off the full stop onto the ground
 *   intro     rest on the title
 *   level n   travel one screen (jumping the pipe), then rest while the level is presented
 *   finish    the camera stops; he walks on to the flagpole and the flag comes down
 * Each rest is a label the scroll gently snaps to, so travel never stops halfway between
 * two levels, and he never walks on while a level is still being presented.
 */
const REST = 0.45; // of the viewport height
const LEAP = 0.8; // scroll per px of camera travel during the leap

/** Walk cycle: one step per this many art pixels travelled. */
const STRIDE = 5;

export function PinnedJourney() {
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const runnerEl = useRef<HTMLCanvasElement>(null);
  const goTo = useRef<(level: number) => void>(() => {});
  const [level, setLevel] = useState(-1);
  const [hud, setHud] = useState(false);

  useLayoutEffect(() => {
    const sec = section.current!;
    const vp = viewport.current!;
    const tr = track.current!;
    const runner = new Runner(runnerEl.current!);
    applySprites(sec);

    const closingEl = tr.querySelector<HTMLElement>('[data-closing]')!;
    const stopEl = tr.querySelector<HTMLElement>('.wall-closing__stop')!;
    // The intro's panel, not its header: the header sits a gutter inside it.
    const introEl = tr.querySelector<HTMLElement>('[data-journey-intro]')!.closest<HTMLElement>('.journey__panel')!;
    const caseEls = [...tr.querySelectorAll<HTMLElement>('[data-case]')];
    const poleEl = tr.querySelector<HTMLElement>('[data-pole]')!;
    const flagEl = tr.querySelector<HTMLElement>('[data-flag]')!;
    const finishEl = tr.querySelector<HTMLElement>('[data-finish]')!;
    const exitEl = tr.querySelector<HTMLElement>('[data-exit-pipe]')!;

    // Persist across rebuilds (resize): a ? block, once hit, stays used.
    const bumped = caseEls.map(() => false);
    let ctx: gsap.Context | null = null;
    let bumpTl: gsap.core.Timeline | null = null;
    let tick: (() => void) | null = null;

    const build = () => {
      ctx?.revert();
      bumpTl?.kill();
      if (tick) gsap.ticker.remove(tick);

      const vw = vp.clientWidth;
      const vh = vp.clientHeight;
      const scale = vh >= 1000 ? 3 : 2;
      const T = TILE * scale;
      const runnerX = Math.round(Math.min(vw * 0.24, vw * 0.5 - T));
      sec.style.setProperty('--tile', `${T}px`);
      sec.style.setProperty('--vw', `${vw}px`);
      sec.style.setProperty('--runner-x', `${runnerX}px`);
      tr.style.transform = 'none';

      // Geometry, in px along the track.
      const origin = tr.getBoundingClientRect().left;
      const at = (el: Element) => el.getBoundingClientRect().left - origin;
      const groundY = vh - 2 * T; // the ground's top edge, on screen
      const maxX = tr.scrollWidth - vw;
      const leapEnd = at(introEl);
      const caseX = caseEls.map(at);
      const pipes = [...tr.querySelectorAll('[data-pipe]')].map((p) => {
        const r = p.getBoundingClientRect();
        return { a: r.left - origin - 2 * T, b: r.right - origin + 2 * T, apex: r.height + T };
      });
      const poleX = at(poleEl);
      // At the finish the camera stops and he walks on, to just short of the pole.
      const finishX = maxX + Math.max(0, poleX - maxX - runner.w * scale - T * 0.75 - runnerX);
      const poleH = poleEl.offsetHeight;
      // He hops the block at the foot of the pole on his way past it.
      const poleBase = poleX + poleEl.offsetWidth / 2 - T / 2;
      pipes.push({ a: poleBase - T * 0.25, b: poleBase + T * 1.5, apex: T * 2 });
      // The exit: he hops up onto the last pipe and goes down it, into the power-ups below.
      const exitL = at(exitEl);
      const exitH = exitEl.offsetHeight;
      const exitMid = exitL + exitEl.offsetWidth / 2;
      const exitA = exitL - T * 1.25;
      const exitX = exitMid - runnerX - (runner.w * scale) / 2;
      const sinkBy = runner.h * scale + 2;

      /* ---------------------------------------------------------- render */

      let taken = false;
      let start = { x: 0, feet: 0, scale };
      let lastX = 0;
      let lastMove = 0;
      let lift = 0; // extra height from a ? block hop
      let inAir = false;
      let shownLevel = -2;
      let shownClear = false;
      let shownHud = false;

      // The journey takes him from the full stop as soon as the camera moves, and gives
      // him back when it returns to rest.
      const take = (camX: number) => {
        taken = true;
        closingEl.dataset.away = '';
        stopEl.dispatchEvent(new Event('journey:settle'));
        const r = closingEl.querySelector('.wall-closing__hero')!.getBoundingClientRect();
        const v = vp.getBoundingClientRect();
        start = { x: r.left - v.left + camX, feet: r.bottom - v.top, scale: r.width / runner.w };
        runner.canvas.style.visibility = 'visible';
      };
      const giveBack = () => {
        taken = false;
        delete closingEl.dataset.away;
        runner.canvas.style.visibility = 'hidden';
      };

      const place = (x: number, feet: number, s: number) => {
        runner.setScale(s);
        runner.canvas.style.transform = `translate3d(${x}px, ${feet - runner.h * s}px, 0)`;
      };

      const render = (x: number) => {
        const camX = Math.min(x, maxX);
        tr.style.transform = `translate3d(${-camX}px, 0, 0)`;

        if (x > 0.5 && !taken) take(camX);
        else if (x <= 0.5 && taken) giveBack();

        const dx = x - lastX;
        lastX = x;
        if (Math.abs(dx) > 0.05) {
          lastMove = performance.now();
          if (taken && x >= leapEnd) runner.facing = dx > 0 ? 'right' : 'left';
        }

        if (taken) {
          if (x < leapEnd) {
            // The leap: from the full stop (moving with the statement) to his spot on the ground.
            const t = x / leapEnd;
            const sx = (start.x - camX) * (1 - t) + runnerX * t;
            const feet = start.feet + (groundY - start.feet) * t - vh * 0.16 * 4 * t * (1 - t);
            const s = start.scale + (scale - start.scale) * t;
            inAir = t < 1;
            runner.draw('jump', 'right');
            place(sx, feet, s);
          } else {
            const sx = runnerX + Math.max(0, x - maxX);
            const centre = camX + sx + (runner.w * scale) / 2;
            let h = 0;
            for (const p of pipes) {
              if (centre <= p.a || centre >= p.b) continue;
              const u = (centre - p.a) / (p.b - p.a);
              h = Math.max(h, p.apex * 4 * u * (1 - u));
            }
            let onPipe = false;
            if (centre > exitA) {
              const u = Math.min(1, (centre - exitA) / (exitMid - exitA));
              h = Math.max(h, exitH * u + T * 1.2 * 4 * u * (1 - u));
              onPipe = u >= 1;
            }
            const sink = state.sink * sinkBy;
            inAir = (h > 0.5 && !onPipe) || lift > 0.5;
            const moving = performance.now() - lastMove < 120;
            if (inAir) runner.draw('jump');
            else if (sink > 0) runner.draw('idle', 'right');
            else if (moving) runner.draw(Math.floor(centre / (STRIDE * scale)) % 2 ? 'walkA' : 'walkB');
            // Going down: the part of him inside the pipe is cut away.
            runner.canvas.style.clipPath = sink > 0 ? `inset(0 0 ${sink}px 0)` : '';
            place(sx, groundY - h - lift + sink, scale);
          }
        }

        // Levels: the words arrive as the level does; the work drifts at its own pace.
        caseEls.forEach((el, i) => {
          const d = (x - caseX[i]) / vw;
          if (Math.abs(d) > 1.3) return;
          const p = 1 - Math.min(1, Math.abs(d) / 0.55);
          const text = el.querySelector<HTMLElement>('[data-case-text]')!;
          text.style.opacity = `${p}`;
          text.style.transform = `translate3d(0, ${(1 - p) * 28}px, 0)`;
          el.querySelector<HTMLElement>('[data-case-visual]')!.style.transform = `translate3d(${-d * vw * 0.12}px, 0, 0)`;
          // Arriving: he hops and bumps the level's ? block.
          if (!bumped[i] && Math.abs(x - caseX[i]) < 0.5) bump(i);
        });

        // The flag comes down the pole as he reaches it.
        const f = Math.min(1, Math.max(0, (x - (finishX - 4 * T)) / (4 * T)));
        flagEl.style.transform = `translate3d(0, ${f * (poleH - flagEl.offsetHeight - T * 0.75)}px, 0)`;

        // The HUD: the level being presented, once the journey is under way.
        let lv = -1;
        caseX.forEach((cx, i) => {
          if (x > cx - vw * 0.5) lv = i;
        });
        if (x > finishX - vw * 0.25) lv = caseX.length;

        // World clear: the moment he reaches the pole (CSS plays it, and resets it on the way back).
        const clear = x >= finishX - 1;
        if (clear !== shownClear) {
          shownClear = clear;
          if (clear) finishEl.dataset.clear = '';
          else delete finishEl.dataset.clear;
        }
        if (lv !== shownLevel) setLevel((shownLevel = lv));
        const on = x > leapEnd * 0.7;
        if (on !== shownHud) setHud((shownHud = on));
      };

      const bump = (i: number) => {
        bumped[i] = true;
        const block = caseEls[i].querySelector<HTMLElement>('[data-block]')!;
        const coin = caseEls[i].querySelector<HTMLElement>('[data-coin]')!;
        const hop = { y: 0 };
        const update = () => {
          lift = hop.y;
          render(state.x);
        };
        bumpTl?.kill();
        bumpTl = gsap
          .timeline({ onComplete: () => ((lift = 0), render(state.x)) })
          .to(hop, { y: T * 1.5, duration: 0.2, ease: 'power2.out', onUpdate: update })
          .call(() => {
            block.dataset.used = '';
            gsap.fromTo(block, { y: 0 }, { y: -T * 0.3, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' });
            gsap.fromTo(coin, { y: 0, autoAlpha: 1 }, { y: -T * 2.4, duration: 0.42, ease: 'power2.out' });
            gsap.fromTo(coin, { scaleX: 1 }, { scaleX: 0.15, duration: 0.07, yoyo: true, repeat: 5, ease: 'none' });
            gsap.to(coin, { autoAlpha: 0, duration: 0.14, delay: 0.36 });
          })
          .to(hop, { y: 0, duration: 0.22, ease: 'power2.in', onUpdate: update });
      };

      // Idle: once scrolling stops, he stands (and blinks now and then).
      let blinkAt = performance.now() + 2600;
      tick = () => {
        if (!taken || inAir || state.x < leapEnd) return;
        const now = performance.now();
        if (now - lastMove < 120) return;
        if (now > blinkAt) {
          runner.draw('blink');
          if (now > blinkAt + 130) {
            runner.draw('idle');
            blinkAt = now + 2600;
          }
        } else if (runner.frame !== 'blink') runner.draw('idle');
      };
      gsap.ticker.add(tick);

      /* -------------------------------------------------------- timeline */

      const state = { x: 0, sink: 0 };
      const rest = Math.round(vh * REST);
      const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true, onUpdate: () => render(state.x) });
      let cursor = 0;
      let from = 0;
      const restAt = (label: string, x: number, length = rest) => {
        tl.to(state, { x, duration: length }, cursor);
        tl.addLabel(label, cursor + length / 2);
        cursor += length;
      };
      const go = (to: number, ratio = 1) => {
        const length = Math.max(1, Math.abs(to - from) * ratio);
        tl.to(state, { x: to, duration: length }, cursor);
        cursor += length;
        from = to;
      };
      restAt('closing', 0, rest * 0.6);
      go(leapEnd, LEAP);
      restAt('intro', leapEnd);
      caseX.forEach((cx, i) => {
        go(cx);
        restAt(`level-${i}`, cx);
      });
      go(finishX);
      restAt('finish', finishX, rest * 0.8);
      go(exitX);
      tl.to(state, { sink: 1, duration: rest * 0.5 }, cursor);
      cursor += rest * 0.5;
      restAt('exit', exitX, rest * 0.3);

      const length = tl.duration();
      const rests = Object.values(tl.labels).map((t) => t / length);
      sec.style.height = `${length + vh}px`;

      ctx = gsap.context(() => {
        const st = ScrollTrigger.create({
          trigger: sec,
          start: 'top top',
          end: `+=${length}`,
          animation: tl,
          scrub: 0.5,
          // To the nearest rest: wherever the scroll comes to a stop, the camera settles on
          // the closer level (directional snapping chained into the scrub's lag and skipped levels).
          // No momentum projection: a fast flick otherwise carries the camera several levels on.
          snap: {
            snapTo: (_: number, self?: ScrollTrigger) => {
              const p = self?.progress ?? 0;
              return rests.reduce((best, r) => (Math.abs(r - p) < Math.abs(best - p) ? r : best), rests[0]);
            },
            inertia: false,
            duration: { min: 0.25, max: 0.8 },
            delay: 0.15,
            ease: 'power1.inOut',
          },
        });
        const scrollTo = (label: string, smooth: boolean) =>
          window.scrollTo({ top: st.start + tl.labels[label], behavior: smooth ? 'smooth' : 'auto' });
        goTo.current = (lv) => scrollTo(`level-${lv}`, true);
        // Other sections (the power-ups' related work) can send the visitor to a level.
        const onGoto = (e: Event) => goTo.current((e as CustomEvent<number>).detail);
        window.addEventListener('journey:goto', onGoto);

        // Keyboard: a level that takes focus is brought into view (its rest), not scrolled
        // to inside the clipped track.
        const onFocus = (e: FocusEvent) => {
          const el = (e.target as HTMLElement).closest('[data-case]');
          const i = caseEls.indexOf(el as HTMLElement);
          if (i >= 0 && Math.abs(state.x - caseX[i]) > 1) scrollTo(`level-${i}`, false);
        };
        tr.addEventListener('focusin', onFocus);
        return () => {
          tr.removeEventListener('focusin', onFocus);
          window.removeEventListener('journey:goto', onGoto);
        };
      }, sec);

      // Blocks already hit stay used; start from wherever the scroll already is.
      caseEls.forEach((el, i) => {
        const block = el.querySelector<HTMLElement>('[data-block]')!;
        if (bumped[i]) block.dataset.used = '';
      });
      runner.canvas.style.visibility = 'hidden';
      runner.draw('idle', 'right');
      render(state.x);
    };

    build();
    ScrollTrigger.refresh();

    let timer = 0;
    let size = `${vp.clientWidth}x${vp.clientHeight}`;
    const onResize = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const next = `${vp.clientWidth}x${vp.clientHeight}`;
        if (next === size) return;
        size = next;
        build();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(timer);
      ctx?.revert();
      bumpTl?.kill();
      if (tick) gsap.ticker.remove(tick);
      delete closingEl.dataset.away;
    };
  }, []);

  return (
    <section ref={section} className="journey journey--pinned" aria-labelledby="journey-title">
      <div ref={viewport} className="journey__viewport">
        <div ref={track} className="journey__track">
          <div className="journey__panel journey__panel--closing">
            <div className="journey__closing">
              <Closing />
            </div>
          </div>
          <div className="journey__panel journey__panel--intro">
            <JourneyTitle onSelect={(i) => goTo.current(i)} />
            <span className="journey__pipe" data-pipe aria-hidden="true" />
          </div>
          {caseStudies.map((s, i) => (
            <div key={s.slug} className="journey__panel">
              <CaseLevel study={s} index={i} props />
            </div>
          ))}
          <div className="journey__panel journey__panel--finish" data-finish>
            <WorldClear />
            <span className="journey-pole" data-pole aria-hidden="true">
              <span className="journey-pole__flag" data-flag />
            </span>
            <span className="journey-fireworks" aria-hidden="true">
              {[0, 1, 2].map((b) => (
                <span key={b} className="journey-fireworks__burst">
                  {Array.from({ length: 8 }, (_, i) => (
                    <span key={i} style={{ '--a': `${i * 45}deg` } as CSSProperties} />
                  ))}
                </span>
              ))}
            </span>
            <span className="journey__pipe journey__pipe--exit" data-exit-pipe aria-hidden="true" />
          </div>
          <div className="journey__ground" aria-hidden="true" />
        </div>

        <canvas ref={runnerEl} className="journey__runner" aria-hidden="true" />

        <nav className="journey-hud" data-on={hud || undefined} data-map={level < 0 || undefined} aria-label="Case study levels">
          <p className="journey-hud__world" aria-live="polite">
            <span>World</span> {level >= 0 && level < caseStudies.length ? levelName(level) : '1'}
            {level >= 0 && level < caseStudies.length && <span className="journey-hud__name"> · {caseStudies[level].name}</span>}
            {level >= caseStudies.length && <span className="journey-hud__name"> · Clear</span>}
          </p>
          <ol className="journey-hud__levels">
            {caseStudies.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  className="journey-hud__level"
                  aria-current={i === level ? 'step' : undefined}
                  data-cleared={i < level || undefined}
                  onClick={() => goTo.current(i)}
                >
                  <span className="visually-hidden">Go to level {levelName(i)}: </span>
                  {levelName(i)}
                  <span className="visually-hidden">, {s.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
