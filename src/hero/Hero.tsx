import { useCallback, useEffect, useRef, useState } from 'react';
import { copy } from '../cms/copy';
import { featuredProjects as projects } from '../content/projects';
import { prefersReducedMotion } from '../design/motion';
import { heroLink } from '../site/heroLink';
import { heroWorld } from '../world/bridge';
import { HeroGame, type BlockRect, type GameStatus } from './game/HeroGame';
import { HeroControls } from './HeroControls';
import { ProjectPanel } from './ProjectPanel';
import './hero.css';

interface HeroProps {
  /** True once the preloader has fully cleared; the intro jump waits for it. */
  ready: boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');
const last = projects.length - 1;

/**
 * Hero: the World 1-1 inspired level is the project navigation. UP sends the
 * character to the next project's ? block, DOWN to the previous one; whichever block
 * it hits decides what the panel shows, so the two can never disagree.
 */
export default function Hero({ ready }: HeroProps) {
  const root = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const playArea = useRef<HTMLDivElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const background = useRef<HTMLCanvasElement>(null);
  const foreground = useRef<HTMLCanvasElement>(null);
  const game = useRef<HeroGame | null>(null);

  /** The project whose block was last hit: what the panel shows. */
  const [current, setCurrent] = useState(0);
  /** The project the visitor has asked for: may be ahead of `current` while travelling. */
  const [requested, setRequested] = useState(0);
  const requestedRef = useRef(0);
  const [status, setStatus] = useState<GameStatus>({ moving: false, target: null });
  const [revealKey, setRevealKey] = useState(0);
  const [blocks, setBlocks] = useState<BlockRect[]>([]);
  const [pressed, setPressed] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    const g = new HeroGame({
      stage: stage.current!,
      playArea: playArea.current!,
      clearOf: headline.current!,
      background: background.current!,
      foreground: foreground.current!,
      reducedMotion: prefersReducedMotion(),
      onHit: (project) => {
        setCurrent(project);
        setRevealKey((k) => k + 1);
      },
      onStatus: setStatus,
      onLayout: ({ blocks, scale, level }) => {
        setBlocks(blocks);
        stage.current!.style.setProperty('--ground-h', `${32 * scale}px`);
        stage.current!.dataset.level = level;
      },
    });
    game.current = g;
    heroWorld.set({ game: g, root: root.current!, slot: slot.current! });
    return () => {
      heroWorld.set(null);
      g.destroy();
    };
  }, []);

  // Intro: once the preloader has gone, the character opens the first project.
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => game.current?.goTo(requestedRef.current), prefersReducedMotion() ? 0 : 450);
    return () => clearTimeout(timer);
  }, [ready]);

  /** Bounded navigation: returns false at either end so the key can fall through. */
  const request = useCallback((index: number) => {
    const next = Math.max(0, Math.min(last, index));
    if (next === requestedRef.current) return false;
    requestedRef.current = next;
    setRequested(next);
    game.current?.goTo(next);
    return true;
  }, []);

  // The site navigation's Works overlay can send the character to a block, and shows
  // which project the level is on.
  useEffect(() => heroLink.onGoTo(request), [request]);
  useEffect(() => heroLink.setCurrent(current), [current]);

  const next = useCallback(() => request(requestedRef.current + 1), [request]);
  const previous = useCallback(() => request(requestedRef.current - 1), [request]);

  // ArrowUp / ArrowDown while the hero is on screen. At either end, or when the hero
  // has scrolled away, the keys keep their normal scrolling behaviour.
  useEffect(() => {
    let inView = true;
    const observer = new IntersectionObserver(([e]) => (inView = e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    observer.observe(stage.current!);
    let release = 0;
    const onKey = (e: KeyboardEvent) => {
      if (!inView || heroLink.overlayOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      // Once the character has left the level for the next section, arrows scroll as usual.
      if (game.current?.mode !== 'level') return;
      if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const dir = e.key === 'ArrowUp' ? 'up' : e.key === 'ArrowDown' ? 'down' : null;
      if (!dir) return;
      if (!(dir === 'up' ? next() : previous())) return;
      e.preventDefault();
      setPressed(dir);
      clearTimeout(release);
      release = window.setTimeout(() => setPressed(null), 160);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      window.removeEventListener('keydown', onKey);
      clearTimeout(release);
    };
  }, [next, previous]);

  const project = projects[current];
  const statusText = status.moving && status.target !== null ? `Jumping to ${pad(status.target + 1)}` : 'Next / Prev';

  return (
    <section ref={root} className="hero" aria-label="Introduction and selected projects">
      <div ref={stage} className="hero__stage">
        <canvas ref={background} className="hero__canvas" aria-hidden="true" />

        {/* Room for the site navigation (site/SiteNav.tsx), which sits fixed above. */}
        <div className="hero__nav" aria-hidden="true" />

        <div className="hero__copy" data-world-exit="up">
          <h1 ref={headline} className="hero-headline">
            {copy.hero.headline.map((line) => (
              <span key={line} className="hero-headline__line">
                {line}
              </span>
            ))}
          </h1>
        </div>

        <canvas ref={foreground} className="hero__canvas hero__canvas--fg" aria-hidden="true" />
        <div ref={playArea} className="hero__play" aria-hidden="true" />

        {/* Pointer shortcut: click a block to send the character there. Keyboard users
            have the arrows and the index, so these stay out of the tab order. */}
        <div className="hero-blocks" aria-hidden="true" data-world-exit="fade">
          {blocks.map((b) => (
            <button
              key={b.project}
              type="button"
              tabIndex={-1}
              className="hero-block"
              data-active={b.project === current}
              data-label={pad(b.project + 1)}
              style={{ left: b.x, top: b.y, width: b.size, height: b.size }}
              onClick={() => request(b.project)}
            />
          ))}
        </div>

        {/* The game's own controls, set into the ground beneath the level. */}
        <div className="hero__pad" data-world-exit="fade">
          <HeroControls
            canNext={requested < last}
            canPrevious={requested > 0}
            onNext={next}
            onPrevious={previous}
            pressed={pressed}
            status={statusText}
          />
        </div>

        {/* Layer for the next section's DOM while it shares this stage. */}
        <div ref={slot} className="hero__scene" />
      </div>

      <div className="hero__panel" data-world-exit="right">
        <ProjectPanel
          project={project}
          index={current}
          total={projects.length}
          revealKey={revealKey}
        />
      </div>

      <p className="visually-hidden" aria-live="polite">
        {`Project ${current + 1} of ${projects.length}: ${project.name}`}
      </p>
    </section>
  );
}
