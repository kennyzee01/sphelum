import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { copy } from './cms/copy';
import { loadHero, loadWall } from './hero';
import { Preloader } from './preloader/Preloader';
import { SiteNav } from './site/SiteNav';
import './world/world.css';

// The preloader fetches these chunks as readiness tasks, so they are cached by hand-off.
const Hero = lazy(loadHero);
const WallOfFame = lazy(loadWall);
const Journey = lazy(() => import('./journey/Journey'));
const PowerUps = lazy(() => import('./powerups/PowerUps'));
const Testimonials = lazy(() => import('./testimonials/Testimonials'));
const Contact = lazy(() => import('./finale/Contact'));
const Footer = lazy(() => import('./finale/Footer'));

type Stage = 'preloading' | 'handoff' | 'done';

/** After the hand-off, how long the sections below the fold wait for an idle moment at most. */
const REST_WAIT = 600;

// Dev-only: ?skipPreloader jumps straight to the hero while working on later sections.
const skip = import.meta.env.DEV && new URLSearchParams(location.search).has('skipPreloader');

/** `intro`: play the preloader. Off when coming back from a case study: it has already played. */
export function App({ intro = true }: { intro?: boolean }) {
  const [stage, setStage] = useState<Stage>(skip || !intro ? 'done' : 'preloading');

  const handoff = useCallback(() => setStage('handoff'), []);
  const complete = useCallback(() => setStage('done'), []);

  // The sections below the fold mount once the hero is on screen and the page is idle: their
  // layout work stays out of the frames that reveal the hero, and a slow chunk among them can
  // never hold the hero back (each group waits only for its own code).
  const [rest, setRest] = useState(false);
  useEffect(() => {
    if (stage !== 'done' || rest) return;
    // Safari has no requestIdleCallback: a short timeout stands in.
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(() => setRest(true), { timeout: REST_WAIT });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setRest(true), 200);
    return () => clearTimeout(id);
  }, [stage, rest]);

  // The page is a scroll-driven story: always start it from the top, and hold scrolling
  // while the preloader is up so the transition can't begin behind it.
  useEffect(() => {
    history.scrollRestoration = 'manual';
  }, []);
  useEffect(() => {
    if (stage === 'done') return;
    const html = document.documentElement;
    window.scrollTo(0, 0);
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = '';
    };
  }, [stage]);

  return (
    <>
      {stage !== 'preloading' && (
        <Suspense fallback={null}>
          <SiteNav />
          {/* The hero and the wall share this track: see world/world.css. */}
          <div className="world-track">
            <Hero ready={stage === 'done'} />
            <div className="world-runway" aria-hidden="true" />
          </div>
          <WallOfFame />
        </Suspense>
      )}
      {rest && (
        <Suspense fallback={null}>
          {copy.order.map((id) =>
            !copy.visible[id] ? null : id === 'journey' ? <Journey key={id} /> : id === 'powerups' ? <PowerUps key={id} /> : <Testimonials key={id} />,
          )}
          <Contact />
          <Footer />
        </Suspense>
      )}
      {stage !== 'done' && <Preloader onHandoff={handoff} onComplete={complete} />}
    </>
  );
}
