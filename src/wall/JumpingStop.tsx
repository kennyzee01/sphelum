import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { getAtlas, type HeroFrame } from '../hero/game/sprites';
import { footPadding } from '../journey/runner';

/** Seconds between the small hops he makes once he's up, and how many per visit. */
const INTERVAL = 6.5;
const HOPS_PER_VISIT = 2;

/**
 * The closing statement's full stop, a small yellow block, as a platform the character
 * lands on. He waits on the baseline beside it; when the statement arrives, the stop
 * gives its little hop, he jumps after it and lands on its top surface, and the stop
 * compresses under him and springs back. He then stays there, idling (with the odd
 * blink), and now and then makes a small hop in place.
 *
 * His feet are aligned to the stop's top edge by the lowest opaque row of each sprite
 * frame, so he stands on it, never in it. With reduced motion he is simply standing on
 * the stop. Leaving and returning to the statement replays the landing.
 *
 * The case study journey borrows him: it sends `journey:settle` (he stands on the stop at
 * once) and marks the statement `data-away` while he is on his travels, during which he
 * is hidden here and does nothing.
 */
export function JumpingStop() {
  const wrap = useRef<HTMLSpanElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const hero = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const w = wrap.current!;
    const d = dot.current!;
    const c = hero.current!;
    const reduced = prefersReducedMotion();
    const atlas = getAtlas();

    // One canvas, sized for the largest frame; every frame is drawn standing on its bottom row.
    const frames = Object.values(atlas.hero).map((f) => f.right);
    c.width = Math.max(...frames.map((f) => f.width));
    c.height = Math.max(...frames.map((f) => f.height));
    const pads = new Map<HTMLCanvasElement, number>();
    let current: { frame: HeroFrame; facing: 'left' | 'right' } = { frame: 'idle', facing: 'left' };
    const draw = (frame: HeroFrame, facing = current.facing) => {
      current = { frame, facing };
      const sprite = atlas.hero[frame][facing];
      if (!pads.has(sprite)) pads.set(sprite, footPadding(sprite));
      const ctx = c.getContext('2d')!;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(sprite, Math.round((c.width - sprite.width) / 2), c.height - sprite.height + pads.get(sprite)!);
    };

    // Geometry in CSS px. x is the canvas's left edge within the stop's box; y is the
    // height of his soles above the baseline (negative = up), so y = -size is the stop's top.
    let size = 0;
    let onDotX = 0;
    let groundX = 0;
    let onDot = reduced;
    let tl: gsap.core.Timeline | null = null;

    const measure = () => {
      size = d.offsetWidth;
      // Whole-number pixel scale, so the sprite stays crisp: about 1.5 stops wide.
      const scale = Math.max(1, Math.round((size * 1.5) / c.width));
      const heroW = c.width * scale;
      c.style.width = `${heroW}px`;
      c.style.height = `${c.height * scale}px`;
      // The stop's box runs below the baseline (the line's descent): lift the canvas so
      // y = 0 is the baseline the stop sits on.
      c.style.bottom = `${w.offsetHeight - (d.offsetTop + d.offsetHeight)}px`;
      onDotX = d.offsetLeft + size / 2 - heroW / 2;
      // His starting spot: on the baseline just past the stop, kept inside the viewport.
      const room = window.innerWidth - w.getBoundingClientRect().right - 8;
      groundX = d.offsetLeft + size + Math.max(size * 0.5, Math.min(size * 2.2, room - heroW));
      gsap.set(c, { x: onDot ? onDotX : groundX, y: onDot ? -size : 0 });
    };

    draw('idle', 'left');
    measure();
    const ro = new ResizeObserver(() => {
      if (!tl?.isActive()) measure();
    });
    ro.observe(w);
    if (reduced) return () => ro.disconnect();

    // Blink now and then while idle.
    const blink = window.setInterval(() => {
      if (tl?.isActive() || current.frame !== 'idle') return;
      draw('blink');
      window.setTimeout(() => current.frame === 'blink' && draw('idle'), 130);
    }, 2600);

    /** The stop compresses under his weight and springs back; he rides it down and up. */
    const landing = (at: number) => {
      tl!
        .to(d, { scaleY: 0.7, scaleX: 1.14, duration: 0.07, ease: 'power2.out' }, at)
        .to(c, { y: -size * 0.7, duration: 0.07, ease: 'power2.out' }, at)
        .to(d, { scaleY: 1, scaleX: 1, duration: 0.55, ease: 'elastic.out(1.1, 0.4)' }, at + 0.07)
        .to(c, { y: -size, duration: 0.55, ease: 'elastic.out(1.1, 0.4)' }, at + 0.07);
    };

    /** From the baseline onto the stop: the stop hops as his cue, he jumps after it. */
    const jumpOn = () => {
      tl?.kill();
      onDot = true;
      tl = gsap.timeline({ onComplete: () => draw('idle', 'left') });
      gsap.set(d, { transformOrigin: '50% 100%' });
      // The cue: the stop crouches and springs up, as it always has…
      tl.to(d, { scaleY: 0.72, scaleX: 1.12, duration: 0.12, ease: 'power2.out' }, 0)
        .to(d, { scaleY: 1, scaleX: 1, y: -size * 3, duration: 0.24, ease: 'power2.out' }, 0.12)
        .to(d, { y: 0, duration: 0.3, ease: 'power2.in' }, 0.36);
      // …and he answers with a small jump, timed to come down just after it has settled.
      tl.call(() => draw('jump', 'left'), [], 0.2)
        .to(c, { x: onDotX, duration: 0.56, ease: 'none' }, 0.2)
        .to(c, { y: -size * 3.4, duration: 0.27, ease: 'power2.out' }, 0.2)
        .to(c, { y: -size, duration: 0.29, ease: 'power2.in' }, 0.47)
        .call(() => draw('idle', 'left'), [], 0.76);
      landing(0.76);
    };

    /** Once he's up: a small hop in place, the stop crouching first to give him a lift. */
    const hopInPlace = () => {
      if (tl?.isActive()) return;
      tl = gsap.timeline({ onComplete: () => draw('idle', 'left') });
      tl.to(d, { scaleY: 0.78, scaleX: 1.1, duration: 0.1, ease: 'power2.out' }, 0)
        .to(c, { y: -size * 0.78, duration: 0.1, ease: 'power2.out' }, 0)
        .to(d, { scaleY: 1, scaleX: 1, duration: 0.12, ease: 'power2.out' }, 0.1)
        .call(() => draw('jump', 'left'), [], 0.1)
        .to(c, { y: -size * 2.6, duration: 0.22, ease: 'power2.out' }, 0.1)
        .to(c, { y: -size, duration: 0.22, ease: 'power2.in' }, 0.32)
        .call(() => draw('idle', 'left'), [], 0.54);
      landing(0.54);
    };

    // On arrival: he waits a beat on the baseline, then jumps on. A couple of small hops
    // follow at a calm pace. Leaving the statement resets him, so the landing replays.
    let timer = 0;
    let hops = 0;
    const away = () => w.closest('[data-away]') !== null;
    const schedule = () => {
      clearTimeout(timer);
      if (hops >= HOPS_PER_VISIT) return;
      timer = window.setTimeout(() => {
        hops++;
        if (!away()) hopInPlace();
        schedule();
      }, INTERVAL * 1000);
    };
    const observer = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (away()) return;
        if (e.intersectionRatio >= 0.6) {
          hops = 0;
          // After the closing lines have stepped into place (already up: just the hops).
          if (onDot) schedule();
          else
            timer = window.setTimeout(() => {
              jumpOn();
              schedule();
            }, 1100);
        } else if (!e.isIntersecting) {
          tl?.kill();
          onDot = false;
          gsap.set(d, { y: 0, scaleX: 1, scaleY: 1 });
          draw('idle', 'left');
          measure();
        }
      },
      { threshold: [0, 0.6] },
    );
    observer.observe(w.closest('[data-closing]') ?? w);

    // Pointing at the stop: he hops (or, if he's still down, jumps on).
    const poke = () => {
      if (tl?.isActive() || away()) return;
      if (onDot) hopInPlace();
      else jumpOn();
    };
    w.addEventListener('pointerenter', poke);

    // Handed to the journey: stand on the stop, still, so he can be picked up from there.
    const settle = () => {
      tl?.kill();
      clearTimeout(timer);
      onDot = true;
      gsap.set(d, { y: 0, scaleX: 1, scaleY: 1 });
      draw('idle', 'right');
      measure();
    };
    w.addEventListener('journey:settle', settle);

    return () => {
      ro.disconnect();
      observer.disconnect();
      clearTimeout(timer);
      clearInterval(blink);
      w.removeEventListener('pointerenter', poke);
      w.removeEventListener('journey:settle', settle);
      tl?.kill();
    };
  }, []);

  return (
    <span ref={wrap} className="wall-closing__stop" aria-hidden="true">
      <span ref={dot} className="wall-closing__dot" />
      <canvas ref={hero} className="wall-closing__hero" />
    </span>
  );
}
