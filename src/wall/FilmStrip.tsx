import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import type { WallFilm } from './content';

interface FilmStripProps {
  films: WallFilm[];
  /** CSS-pixel rectangle of the wall's channel, relative to the wall's layer. */
  rect: { left: number; top: number; width: number; height: number };
  /** The channel has opened: films may load, play and travel. */
  revealed: boolean;
  reducedMotion: boolean;
}

/** Space between films, in CSS px: the dark of the wall showing through. */
const GAP = 12;
/** Seconds a film takes to travel its own width: slow enough to watch each one. */
const SECONDS_PER_FILM = 14;

/** Momentum after a throw: the share of its speed kept each second. */
const FRICTION = 0.04;
/** Pixels a touch must travel sideways before it is a drag rather than a scroll. */
const SLOP = 6;

/**
 * Aurel Studio's films travelling right to left through a channel in the wall, as one
 * continuous strip. The films are laid out twice in a row; the strip's position wraps by
 * exactly one set's width, so it loops with no visible reset in either direction.
 *
 * One loop owns the position. Left alone, the strip travels at a constant speed. Grab it
 * and it follows the pointer exactly; let go and it coasts on the throw while the travel
 * eases back in. Vertical swipes are left to the page (touch-action: pan-y). Where the
 * wall stands on its own (phones), the whole wall is the handle, marked
 * `data-film-surface`: a finger anywhere on the bricks moves the strip.
 *
 * Films download only as they approach the opening, and play only while inside it, with
 * the wall on screen, the tab visible and nobody dragging: every other moment the video
 * element itself is paused.
 * With reduced motion the strip stands still and scrolls by hand instead; nothing
 * autoplays, and each film has its own play button.
 */
export function FilmStrip({ films, rect, revealed, reducedMotion }: FilmStripProps) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [holding, setHolding] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  const filmW = Math.round((rect.height * 16) / 9);
  const loop = films.length * (filmW + GAP);
  const moving = revealed && !holding && !reducedMotion;

  // Playback follows what can be seen: the wall on screen and the tab in front.
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    observer.observe(root.current!);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Travel, drag and momentum: one position, written by one loop (and by the drag itself,
  // so the strip is under the pointer on the very frame it moves).
  const movingRef = useRef(moving);
  movingRef.current = moving;
  useEffect(() => {
    if (reducedMotion) return;
    const strip = root.current!;
    // What the pointer takes hold of: the whole wall where it stands alone, else the strip.
    const surface = strip.closest<HTMLElement>('[data-film-surface]') ?? strip;
    const el = track.current!;
    const speed = filmW / SECONDS_PER_FILM;
    let offset = 0;
    let factor = 0;
    let velocity = 0;
    let inView = false;
    const render = () => {
      offset = ((offset % loop) + loop) % loop;
      el.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    };

    // The pointer that has hold of the strip, and its recent path for the throw.
    let grip: { id: number; x: number; y: number; from: number; live: boolean; samples: { x: number; t: number }[] } | null = null;

    const down = (e: PointerEvent) => {
      if (grip || (e.pointerType === 'mouse' && e.button !== 0)) return;
      grip = { id: e.pointerId, x: e.clientX, y: e.clientY, from: offset, live: e.pointerType === 'mouse', samples: [{ x: e.clientX, t: e.timeStamp }] };
      velocity = 0;
      if (grip.live) begin(e);
    };
    const begin = (e: PointerEvent) => {
      grip!.live = true;
      grip!.x = e.clientX;
      grip!.from = offset;
      surface.dataset.dragging = '';
      setDragging(true);
      try {
        surface.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone (released mid-gesture): the drag ends on its own.
      }
      if (e.pointerType === 'mouse') e.preventDefault(); // no text selection or native drag
    };
    const move = (e: PointerEvent) => {
      if (!grip || e.pointerId !== grip.id) return;
      if (!grip.live) {
        // A touch becomes a drag once it is clearly sideways; otherwise the page scrolls.
        const dx = Math.abs(e.clientX - grip.x);
        if (dx < SLOP || dx < Math.abs(e.clientY - grip.y)) return;
        begin(e);
      }
      offset = grip.from - (e.clientX - grip.x);
      render();
      grip.samples.push({ x: e.clientX, t: e.timeStamp });
      while (grip.samples.length > 2 && e.timeStamp - grip.samples[0].t > 100) grip.samples.shift();
    };
    const up = (e: PointerEvent) => {
      if (!grip || e.pointerId !== grip.id) return;
      if (grip.live && e.type === 'pointerup') {
        // The throw: pointer speed over its last ~100ms, if it was still moving at release.
        const first = grip.samples[0];
        const last = grip.samples[grip.samples.length - 1];
        const dt = (last.t - first.t) / 1000;
        velocity = dt > 0 && e.timeStamp - last.t < 80 ? -(last.x - first.x) / dt : 0;
        velocity = Math.max(-4000, Math.min(4000, velocity));
      }
      if (surface.hasPointerCapture(e.pointerId)) surface.releasePointerCapture(e.pointerId);
      if (grip.live) {
        factor = 0; // travel eases back in from a standstill, under the coast
        delete surface.dataset.dragging;
        setDragging(false);
      }
      grip = null;
    };
    const noDrag = (e: Event) => e.preventDefault();
    // Once a touch is a sideways drag, it is the strip's alone: iOS would otherwise start a
    // scroll partway through and cancel the drag.
    const holdTouch = (e: TouchEvent) => {
      if (grip?.live && e.cancelable) e.preventDefault();
    };

    surface.addEventListener('pointerdown', down);
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerup', up);
    surface.addEventListener('pointercancel', up);
    surface.addEventListener('lostpointercapture', up);
    surface.addEventListener('dragstart', noDrag);
    surface.addEventListener('touchmove', holdTouch, { passive: false });

    const observer = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
    observer.observe(strip);
    const tick = (_t: number, deltaMs: number) => {
      if (!inView || document.hidden || grip?.live) return;
      const dt = Math.min(0.05, deltaMs / 1000);
      factor += ((movingRef.current ? 1 : 0) - factor) * Math.min(1, dt * 1.5);
      velocity *= FRICTION ** dt;
      if (Math.abs(velocity) < 2) velocity = 0;
      if (factor < 0.001 && velocity === 0) return;
      offset += (speed * factor + velocity) * dt;
      render();
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      surface.removeEventListener('pointerdown', down);
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerup', up);
      surface.removeEventListener('pointercancel', up);
      surface.removeEventListener('lostpointercapture', up);
      surface.removeEventListener('dragstart', noDrag);
      surface.removeEventListener('touchmove', holdTouch);
      delete surface.dataset.dragging;
    };
  }, [filmW, loop, reducedMotion]);

  const copies = reducedMotion ? [0] : [0, 1];

  return (
    <div
      ref={root}
      className="film-strip"
      data-reduced={reducedMotion}
      data-dragging={dragging || undefined}
      data-wall-screen
      style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, '--film-w': `${filmW}px`, '--film-gap': `${GAP}px` } as React.CSSProperties}
      role="region"
      aria-label="Aurel Studio films"
      aria-roledescription={reducedMotion ? undefined : 'draggable film strip'}
      tabIndex={reducedMotion ? 0 : undefined}
      // Keyboard focus inside the strip holds the travel still (there are no pointer holds:
      // the pointer takes the strip by dragging it).
      onFocus={() => setHolding(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHolding(false)}
    >
      <div ref={track} className="film-strip__track">
        {copies.map((copy) =>
          films.map((film) => (
            <StripFilm
              key={`${copy}-${film.slug}`}
              film={film}
              width={filmW}
              strip={root}
              // The second set exists only to close the loop: hidden from assistive tech.
              duplicate={copy === 1}
              // Paused for real while dragged, off screen or in a background tab.
              active={revealed && onScreen && tabVisible && !dragging}
              reducedMotion={reducedMotion}
            />
          )),
        )}
      </div>
    </div>
  );
}

interface StripFilmProps {
  film: WallFilm;
  width: number;
  strip: React.RefObject<HTMLDivElement | null>;
  duplicate: boolean;
  active: boolean;
  reducedMotion: boolean;
}

function StripFilm({ film, width, strip, duplicate, active, reducedMotion }: StripFilmProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [userPlaying, setUserPlaying] = useState(false);

  // "Near" = inside the opening or about to enter it from the right.
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setNear(e.isIntersecting), {
      root: strip.current,
      rootMargin: '0px 35% 0px 0px',
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, [strip]);

  const shouldPlay = active && near && (reducedMotion ? userPlaying : true);
  const wanted = useRef(shouldPlay);
  wanted.current = shouldPlay;

  useEffect(() => {
    const v = video.current!;
    if (shouldPlay) {
      if (!v.getAttribute('src')) {
        // The smallest source that still covers the film at this screen's density.
        const need = width * Math.min(2, window.devicePixelRatio || 1);
        const source = film.sources.find((s) => s.width >= need) ?? film.sources[film.sources.length - 1];
        v.src = source.src;
      }
      v.play().then(
        // A play that finished starting after the film was told to stop is stopped again.
        () => !wanted.current && v.pause(),
        () => reducedMotion && setUserPlaying(false),
      );
    } else {
      v.pause();
    }
  }, [shouldPlay, film.sources, width, reducedMotion]);

  // The element's own state is the truth: if it starts playing when it shouldn't, it stops.
  useEffect(() => {
    const v = video.current!;
    const guard = () => !wanted.current && v.pause();
    v.addEventListener('playing', guard);
    return () => v.removeEventListener('playing', guard);
  }, []);

  return (
    <div ref={root} className="film-strip__film" aria-hidden={duplicate || undefined} inert={duplicate || undefined}>
      <video ref={video} muted loop playsInline preload="none" poster={film.poster} aria-label={film.description} />
      {reducedMotion && (
        <button
          type="button"
          className="film-strip__toggle"
          aria-label={`${userPlaying ? 'Pause' : 'Play'} ${film.name} film`}
          aria-pressed={userPlaying}
          onClick={() => setUserPlaying((p) => !p)}
        >
          {userPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
      )}
    </div>
  );
}

function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <rect x="2" y="1" width="3" height="10" fill="currentColor" />
      <rect x="7" y="1" width="3" height="10" fill="currentColor" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
    </svg>
  );
}
