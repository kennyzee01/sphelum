import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { followLayout } from '../design/layout';
import { prefersReducedMotion } from '../design/motion';
import { SPLIT_QUERY } from '../hero/game/HeroGame';
import { getAtlas, TILE } from '../hero/game/sprites';
import { heroWorld, type HeroWorld } from '../world/bridge';
import { wallFilms } from './content';
import { FilmStrip } from './FilmStrip';
import { stripPlan } from './layout';
import { WallPainter } from './painter';
import { WallScene, type SceneLayout } from './WallScene';
import { WallStory } from './WallStory';
import './wall.css';

gsap.registerPlugin(ScrollTrigger);

/*
 * Scroll timeline of the pinned transition (fractions of the runway):
 *   0.00–0.12  the hero's interface lifts away; the level fades
 *   0.03       the character runs and leaps onto the plinth (played in real time)
 *   0.12–0.78  the wall is built, foundation first
 *   channel    the film channel opens as soon as the course above it is placed
 *   0.86       the filmstrip starts to travel and play; the rest of the runway lets the wall settle
 */
const BUILD_AT = 0.12;
const BUILD_FOR = 0.66;
const ENTER_AT = 0.03;
const LEAVE_AT = 0.015;
const PLAY_AT = 0.86;

function useHeroWorld() {
  const [world, setWorld] = useState<HeroWorld | null>(heroWorld.get());
  useEffect(() => heroWorld.subscribe(setWorld), []);
  return world;
}

function usePinnable() {
  const query = () => window.matchMedia(SPLIT_QUERY).matches && !prefersReducedMotion();
  const [pinnable, setPinnable] = useState(query);
  useEffect(() => {
    const mq = window.matchMedia(SPLIT_QUERY);
    const update = () => setPinnable(query());
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return pinnable;
}

/**
 * The Wall of Fame. On desktop it is built inside the hero's world as the visitor
 * scrolls (the hero's ground becomes its foundation, and the character lands beside
 * it). On smaller screens, and with reduced motion, it is its own section drawn by the
 * same painter, followed in both cases by the wall's name, its figures and the closing.
 */
export default function WallOfFame() {
  const world = useHeroWorld();
  const pinnable = usePinnable();
  const pinned = pinnable && world !== null;

  // The wall is the first scroll-driven section and is always on the page: it keeps every
  // trigger on the page following the layout (late fonts, sections mounting below).
  useEffect(() => followLayout(), []);

  return (
    <section className="wall" aria-labelledby="wall-title">
      {pinned ? <PinnedWall world={world} /> : <StandaloneWall scale={world?.game.geometry.scale ?? 2} />}
      <WallStory />
    </section>
  );
}

/* ------------------------------------------------------------------ pinned */

function PinnedWall({ world }: { world: HeroWorld }) {
  const scene = useRef<WallScene | null>(null);
  const [layout, setLayout] = useState<SceneLayout | null>(null);
  const [playing, setPlaying] = useState(false);

  // Attach the scene to the hero's world and give the hero a runway to stay pinned on.
  useEffect(() => {
    const track = world.root.parentElement!;
    track.dataset.pinned = '';
    const s = new WallScene(setLayout);
    scene.current = s;
    world.game.setScene(s);
    ScrollTrigger.refresh();
    return () => {
      world.game.setScene(null);
      delete track.dataset.pinned;
      ScrollTrigger.refresh();
    };
  }, [world]);

  // The scroll timeline; rebuilt when the wall is re-laid out (resize).
  useLayoutEffect(() => {
    const s = scene.current;
    if (!layout || !s) return;
    const track = world.root.parentElement!;
    const ctx = gsap.context(() => {
      const exits = (kind: string) => world.root.querySelectorAll(`[data-world-exit="${kind}"]`);
      const tl = gsap.timeline({ defaults: { ease: 'none' } });
      tl.to(exits('up'), { y: -72, autoAlpha: 0, duration: 0.12, ease: 'power2.in', stagger: 0.01 }, 0)
        .to(exits('right'), { x: 96, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0)
        .to(exits('fade'), { autoAlpha: 0, duration: 0.05 }, 0)
        .to(s, { fade: 1, duration: 0.1 }, 0.02)
        .to(s, { build: 1, duration: BUILD_FOR }, BUILD_AT);

      // The channel opens from its centre line once the course above it is in place.
      tl.fromTo(
        '[data-wall-screen]',
        { clipPath: 'inset(50% 0% 50% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.08, ease: 'power3.out' },
        BUILD_AT + layout.framedAt * BUILD_FOR,
      );
      // Fully open, the channel holds no clip at all: Safari can leave a clip-path over the
      // films' video layers half-painted. Scrubbing back puts the clip back first.
      tl.set('[data-wall-screen]', { clipPath: 'none' }, BUILD_AT + layout.framedAt * BUILD_FOR + 0.08);
      tl.set({}, {}, 1);

      const sync = (p: number) => {
        if (p > ENTER_AT && !s.active) {
          s.active = true;
          world.game.enterScene();
        } else if (p < LEAVE_AT && s.active) {
          s.active = false;
          world.game.leaveScene();
        }
        setPlaying(p > PLAY_AT);
      };
      ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        animation: tl,
        onUpdate: (self) => sync(self.progress),
        onRefresh: (self) => sync(self.progress),
      });
    }, world.slot);
    return () => ctx.revert();
  }, [layout, world]);

  if (!layout) return null;
  return createPortal(
    <WallLayer layout={layout} revealed={playing} />,
    world.slot,
  );
}

/* -------------------------------------------------------------- standalone */

const SKY = 3; // tiles of sky above the standalone wall
/** Seconds the standalone wall takes to build, course by course. */
const BUILD_SECONDS = 1.8;

function StandaloneWall({ scale }: { scale: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [layout, setLayout] = useState<SceneLayout | null>(null);
  const [revealed, setRevealed] = useState(false);
  const reduced = prefersReducedMotion();

  const painter = useRef(new WallPainter());
  const build = useRef(reduced ? 1 : 0);
  const opened = useRef(false);
  const geo = useRef({ artW: 0, artH: 0, groundTop: 0 });

  const draw = () => {
    const c = canvas.current;
    if (!c || !geo.current.artW) return;
    const ctx = c.getContext('2d')!;
    const { artW, artH, groundTop } = geo.current;
    const atlas = getAtlas();
    ctx.fillStyle = '#4b87f2';
    ctx.fillRect(0, 0, artW, artH);
    // One cloud, centred above the wall.
    ctx.drawImage(atlas.cloud, Math.round(artW / 2 - atlas.cloud.width / 2), 10);
    for (let y = groundTop; y < artH; y += TILE) for (let x = 0; x < artW; x += TILE) ctx.drawImage(atlas.ground, x, y);
    painter.current.draw(ctx, build.current, groundTop);
  };

  // Lay the wall out for the available width: gallery when wide, stacked otherwise.
  useLayoutEffect(() => {
    const el = wrap.current!;
    if (!reduced) painter.current.order = 'top-down';
    const measure = () => {
      const artW = Math.floor(el.clientWidth / scale);
      const cols = Math.floor(artW / TILE);
      // Wide screens leave sky either side of the wall; phones use the full width.
      const plan = stripPlan(cols >= 34 ? cols - 6 : cols, scale);
      const ox = Math.round((artW - plan.cols * TILE) / 2);
      const oy = SKY * TILE;
      const groundTop = oy + plan.rows * TILE;
      const artH = groundTop + TILE * 2;
      geo.current = { artW, artH, groundTop };
      const c = canvas.current!;
      c.width = artW;
      c.height = artH;
      c.style.width = `${artW * scale}px`;
      c.style.height = `${artH * scale}px`;
      el.style.height = `${artH * scale}px`;
      painter.current.layout(plan, ox, oy);
      // Only a real change re-lays the films and rebuilds the timeline: rebuilding resets the
      // channel to closed, and iOS reports the wall's own height change straight back here.
      setLayout((prev) =>
        prev && prev.ox === ox && prev.oy === oy && prev.scale === scale && prev.plan.cols === plan.cols && prev.plan.rows === plan.rows
          ? prev
          : { plan, ox, oy, scale, framedAt: painter.current.framedAt(plan.strip) },
      );
      draw();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale]);

  // Simplified construction: as the wall comes into view, its courses arrive top-down over a
  // fixed time and the channel opens once the course above it is placed. Timed, not tied to
  // the scroll position, so it always completes: on iPhone a scrubbed build could wait
  // half-built or never start. Once built, it stays built, and the channel stays open.
  useLayoutEffect(() => {
    if (!layout) return;
    if (reduced) {
      setRevealed(true);
      return;
    }
    const el = wrap.current!;
    const screen = el.querySelector<HTMLElement>('[data-wall-screen]')!;
    const openAt = Math.min(0.9, layout.framedAt);
    const open = () => {
      if (opened.current) return;
      opened.current = true;
      setRevealed(true);
      gsap.fromTo(
        screen,
        { clipPath: 'inset(50% 0% 50% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power3.out', clearProps: 'clipPath' },
      );
    };
    if (!opened.current) gsap.set(screen, { clipPath: 'inset(50% 0% 50% 0%)' });

    let tween: gsap.core.Tween | null = null;
    let fallback = 0;
    // The whole wall, at once: the end of every build, and the fallback if the animation
    // stalls (a throttled frame loop): never a half-built or empty wall.
    const finish = () => {
      tween?.kill();
      clearTimeout(fallback);
      build.current = 1;
      draw();
      open();
    };
    const start = () => {
      if (tween) return;
      const proxy = { build: build.current };
      tween = gsap.to(proxy, {
        build: 1,
        duration: BUILD_SECONDS * (1 - proxy.build),
        ease: 'none',
        onUpdate: () => {
          build.current = proxy.build;
          draw();
          if (build.current >= openAt) open();
        },
        onComplete: finish,
      });
      fallback = window.setTimeout(finish, (BUILD_SECONDS + 1.5) * 1000);
    };
    if (build.current >= 1) {
      finish();
      return;
    }
    draw();
    // Starts once the wall's top is well inside the screen; already scrolled past: built. The
    // observed area reaches far above the screen, so a fling that carries the wall straight
    // past between two checks still counts as reaching it.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (e.boundingClientRect.bottom < 0) finish();
        else start();
      },
      { rootMargin: '1000000px 0px -15% 0px' },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(fallback);
      tween?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  return (
    // The whole wall is the films' handle here: drag anywhere on it (FilmStrip).
    <div ref={wrap} className="wall-standalone" data-film-surface={reduced ? undefined : ''}>
      <canvas ref={canvas} className="wall-standalone__canvas" aria-hidden="true" />
      {layout && <WallLayer layout={layout} revealed={revealed} />}
    </div>
  );
}

/* ------------------------------------------------------------------- layer */

interface WallLayerProps {
  layout: SceneLayout;
  revealed: boolean;
}

/** DOM laid over the painted wall: the filmstrip in its channel. */
function WallLayer({ layout, revealed }: WallLayerProps) {
  const { plan, ox, oy, scale } = layout;
  const reduced = prefersReducedMotion();
  const { strip } = plan;
  const rect = {
    left: (ox + strip.x * TILE) * scale,
    top: (oy + strip.y * TILE) * scale,
    width: strip.w * TILE * scale,
    height: strip.h * TILE * scale,
  };

  return (
    // Inert until the films are revealed: no focus lands on controls still sealed in the wall.
    <div className="wall-layer" role="region" aria-label="The Wall of Fame: selected work" inert={!revealed}>
      <FilmStrip films={wallFilms} rect={rect} revealed={revealed} reducedMotion={reduced} />
    </div>
  );
}
