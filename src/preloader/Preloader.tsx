import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { LoadingIndicator, type LoadingIndicatorHandle } from './LoadingIndicator';
import { LoadTracker } from './loading/LoadTracker';
import { createPreloadTasks } from './loading/tasks';
import { TetrisEngine, type StageLayout } from './tetris/TetrisEngine';
import { playExit, playIntro, revealWelcome, type PreloaderElements } from './transitions';
import { grainTexture } from './grain';
import { Welcome } from './Welcome';
import './preloader.css';

interface PreloaderProps {
  /** The next section should mount now: it sits underneath while the tube powers off. */
  onHandoff: () => void;
  /** The preloader has fully faded and can be unmounted. */
  onComplete: () => void;
}

/** Pieces start falling once the grid has surfaced. */
const FIRST_DROP = 0.95;
/** WELCOME rises after this many pieces have landed. */
const WELCOME_AFTER = 4;
/** How long the finished composition holds before exiting. */
const HOLD = 0.75;
/** Past this, remaining pieces hard-drop and we leave with whatever has loaded. */
const MAX_WAIT = 9_000;
/** Absolute failsafe: nothing (not even a thrown error) keeps the preloader up longer. */
const FAILSAFE = 14_000;
/** The counter starts once the readout begins fading in (see playIntro), in ms. */
const READOUT_START = 550;
const READOUT_START_REDUCED = 100;
/** Fastest the counter may climb, in percent per second (~1.4s for a full run). */
const MAX_RATE = 70;

export function Preloader({ onHandoff, onComplete }: PreloaderProps) {
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const boardCanvas = useRef<HTMLCanvasElement>(null);
  const pieceCanvas = useRef<HTMLCanvasElement>(null);
  const settledCanvas = useRef<HTMLCanvasElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const welcome = useRef<HTMLDivElement>(null);
  const indicator = useRef<LoadingIndicatorHandle>(null);

  // Latest callbacks without re-running the effect.
  const callbacks = useRef({ onHandoff, onComplete });
  callbacks.current = { onHandoff, onComplete };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    // Dev-only: ?reducedMotion previews the reduced-motion experience.
    const reduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (import.meta.env.DEV && params.has('reducedMotion'));
    // Dev-only: ?preloaderHold freezes on the finished composition for review.
    const review = import.meta.env.DEV && params.has('preloaderHold');
    const el: PreloaderElements = {
      root: root.current!,
      screen: screen.current!,
      board: boardCanvas.current!,
      beam: beam.current!,
      indicator: indicator.current!.element!,
      welcome: welcome.current!,
    };
    el.screen.style.setProperty('--grain', grainTexture());
    let disposed = false;
    let handedOff = false;
    const timers: number[] = [];
    const tweens: gsap.core.Animation[] = [];

    const finish = () => {
      if (disposed) return;
      disposed = true;
      if (!handedOff) callbacks.current.onHandoff();
      callbacks.current.onComplete();
    };
    if (!review) timers.push(window.setTimeout(finish, FAILSAFE));

    // --- Loading -----------------------------------------------------------
    let stageReady!: () => void;
    const tracker = new LoadTracker(createPreloadTasks(new Promise<void>((r) => (stageReady = r))));

    // --- Stage -------------------------------------------------------------
    let welcomeShown = false;
    let compositionDone!: () => void;
    const composed = new Promise<void>((r) => (compositionDone = r));

    const placeWelcome = ({ zone }: StageLayout) => {
      const w = el.welcome;
      Object.assign(w.style, { left: `${zone.x}px`, top: `${zone.y}px`, width: `${zone.w}px`, height: `${zone.h}px` });
      fitWelcome(w, zone.w, zone.h);
    };

    const engine = new TetrisEngine({
      boardCanvas: el.board as HTMLCanvasElement,
      pieceCanvas: pieceCanvas.current!,
      settledCanvas: settledCanvas.current!,
      reducedMotion: reduced,
      getProgress: () => tracker.progress,
      // Layout boxes, not getBoundingClientRect: the intro squashes the screen with
      // transforms, and a measurement taken mid-intro must not shrink the reserve.
      bottomInset: () => el.screen.clientHeight - el.indicator.offsetTop,
      onLayout: placeWelcome,
      onLand: (landed, total) => {
        if (!welcomeShown && landed >= Math.min(WELCOME_AFTER, total)) {
          welcomeShown = true;
          tweens.push(revealWelcome(el.welcome, reduced));
        }
        if (landed === total) compositionDone();
      },
    });
    // The board is genuinely ready once its first frame has been painted.
    requestAnimationFrame(() => requestAnimationFrame(() => stageReady()));
    // The display face swaps in after layout: refit once it arrives.
    document.fonts.ready.then(() => !disposed && fitWelcome(el.welcome));
    // The readout's height can change (mono face arriving, viewport resize): keep the reserve in step.
    const indicatorObserver = new ResizeObserver(() => engine.relayout());
    indicatorObserver.observe(el.indicator);

    tweens.push(playIntro(el, reduced));
    engine.start(reduced ? 0.3 : FIRST_DROP);

    // --- Readout -----------------------------------------------------------
    // The counter eases toward real progress; it never runs ahead of it. It holds at 0
    // until the readout has surfaced, and its climb rate is capped so a warm cache still
    // reads as 0 → 100 rather than a jump.
    let shown = 0;
    let readoutLive = false;
    /** Loading has finished (or been abandoned at MAX_WAIT): the counter completes to 100. */
    let loadingDone = false;
    const goal = () => (loadingDone ? 100 : tracker.progress * 100);
    timers.push(window.setTimeout(() => (readoutLive = true), reduced ? READOUT_START_REDUCED : READOUT_START));
    // Timed by the clock, not GSAP's delta: GSAP's lag smoothing reports a stalled frame as
    // 33ms, which on a struggling phone left the counter crawling until the failsafe cut it off.
    let lastFrame = 0;
    const readout = () => {
      const now = performance.now();
      const dt = lastFrame ? Math.min(0.5, (now - lastFrame) / 1000) : 0;
      lastFrame = now;
      if (!readoutLive) return;
      const target = goal();
      shown = Math.min(target, shown + (target - shown) * (1 - Math.exp(-dt * 4.5)), shown + MAX_RATE * dt);
      if (target - shown < 0.4) shown = target;
      indicator.current?.setValue(shown);
    };
    gsap.ticker.add(readout);
    let readoutWaiter: (() => void) | null = null;
    const readoutSettled = () =>
      new Promise<void>((resolve) => {
        readoutWaiter = () => {
          if (shown < goal()) return;
          gsap.ticker.remove(readoutWaiter!);
          resolve();
        };
        gsap.ticker.add(readoutWaiter);
      });

    // --- Sequence ----------------------------------------------------------
    const timedOut = new Promise<'timeout'>((resolve) => {
      timers.push(window.setTimeout(() => resolve('timeout'), MAX_WAIT));
    });

    (async () => {
      const outcome = await Promise.race([tracker.settled, timedOut]);
      if (disposed) return;
      loadingDone = true;
      if (outcome === 'timeout') {
        console.warn('[preloader] Max wait reached; continuing with partial readiness.');
        engine.hardDrop();
      } else {
        // Settled, possibly with failures: progress may never reach 100, so lift the gate.
        engine.unlock();
      }
      await composed;
      await readoutSettled();
      if (disposed) return;

      // PHASE 04: honest status, hold the finished frame for a beat.
      const ok = outcome !== 'timeout' && outcome.ok;
      indicator.current?.setState(ok ? 'ready' : 'partial');
      await new Promise((r) => timers.push(window.setTimeout(r, review ? 3_600_000 : HOLD * 1000)));
      if (disposed) return;

      // PHASE 05
      await playExit(el, () => engine.clear(), reduced, () => {
        handedOff = true;
        callbacks.current.onHandoff();
      });
      finish();
    })().catch((error) => {
      console.error('[preloader] Sequence failed; handing off.', error);
      finish();
    });

    return () => {
      disposed = true;
      timers.forEach(clearTimeout);
      gsap.ticker.remove(readout);
      indicatorObserver.disconnect();
      if (readoutWaiter) gsap.ticker.remove(readoutWaiter);
      tweens.forEach((t) => t.kill());
      gsap.killTweensOf([el.root, el.screen, el.board, el.beam, el.indicator]);
      gsap.killTweensOf(el.welcome.querySelectorAll('*'));
      engine.destroy();
    };
  }, []);

  return (
    <div ref={root} className="preloader">
      <div ref={screen} className="crt">
        <div className="crt__phosphor" aria-hidden="true" />
        <canvas ref={boardCanvas} className="stage stage--board" aria-hidden="true" />
        <canvas ref={settledCanvas} className="stage" aria-hidden="true" />
        <canvas ref={pieceCanvas} className="stage stage--pieces" aria-hidden="true" />
        <Welcome ref={welcome} />
        <LoadingIndicator ref={indicator} />
        <div className="crt__scanlines" aria-hidden="true" />
        <div className="crt__grain" aria-hidden="true" />
        <div className="crt__vignette" aria-hidden="true" />
        <div className="crt__glass" aria-hidden="true" />
        <div ref={beam} className="crt__beam" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Sizes WELCOME to fill its zone: measured at 100px, then scaled to fit width and height. */
function fitWelcome(container: HTMLElement, zoneW = container.clientWidth, zoneH = container.clientHeight) {
  const word = container.querySelector<HTMLElement>('.welcome__word');
  if (!word || !zoneW) return;
  const spacing = word.style.letterSpacing;
  word.style.letterSpacing = '0.02em';
  word.style.fontSize = '100px';
  const natural = word.scrollWidth;
  word.style.letterSpacing = spacing;
  const size = Math.min((100 * zoneW * 0.9) / natural, zoneH * 0.52);
  container.style.setProperty('--word-size', `${size.toFixed(2)}px`);
  word.style.fontSize = '';
}
