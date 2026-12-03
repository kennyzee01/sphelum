/**
 * The concrete things the portfolio needs before it can be shown. Each is a real,
 * observable event: nothing here is a timer pretending to be progress.
 */
import { heroAssets, loadHero, loadWall } from '../../hero';
import type { LoadTask } from './LoadTracker';

const windowLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', () => resolve(), { once: true });
  });

const fontLoaded = async (font: string, sample: string) => {
  const faces = await document.fonts.load(font, sample);
  if (!faces.length) throw new Error(`No font face matched ${font}`);
};

const imageDecoded = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => img.decode().then(resolve, resolve); // decode() can reject for SVGs; load is enough
    img.onerror = () => reject(new Error(`Image failed: ${src}`));
    img.src = src;
  });

export function createPreloadTasks(stageReady: Promise<void>): LoadTask[] {
  const tasks: LoadTask[] = [
    { id: 'document', weight: 2, timeout: 10_000, run: windowLoaded },
    { id: 'font:display', weight: 1.5, timeout: 5_000, run: () => fontLoaded('800 100px "Geist Variable"', 'WELCOME') },
    // The hero headline and project titles (Semi-Condensed and Normal widths).
    { id: 'font:headline', weight: 1.5, timeout: 5_000, run: () => fontLoaded('semi-condensed 400 100px "Groovezilla"', 'A little jump goes a long way.') },
    { id: 'font:title', weight: 0.5, timeout: 5_000, run: () => fontLoaded('400 32px "Groovezilla"', 'Placeholder project') },
    { id: 'font:mono', weight: 1, timeout: 5_000, run: () => fontLoaded('500 12px "Geist Mono Variable"', 'LOADING 0123456789%') },
    { id: 'stage', weight: 1, timeout: 4_000, run: () => stageReady },
    // The next section ships as its own chunk; it's ready once its code has arrived.
    { id: 'module:hero', weight: 2, timeout: 10_000, run: loadHero },
    // Queued behind the page and the hero so it doesn't compete with the intro's first frames.
    { id: 'module:wall', weight: 1, timeout: 10_000, run: () => Promise.all([windowLoaded(), loadHero()]).then(loadWall) },
    ...heroAssets.map((src) => ({ id: `asset:${src}`, weight: 1, timeout: 8_000, run: () => imageDecoded(src) })),
  ];

  // Dev-only switches for exercising slow and failing networks:
  //   ?preloaderDelay=4000   adds a resource that takes 4s
  //   ?preloaderFail         adds a resource that fails to load
  if (import.meta.env.DEV) {
    const params = new URLSearchParams(location.search);
    const delay = Number(params.get('preloaderDelay'));
    if (delay) tasks.push({ id: 'dev:latency', weight: 3, timeout: 30_000, run: () => new Promise((r) => setTimeout(r, delay)) });
    if (params.has('preloaderFail')) tasks.push({ id: 'dev:missing', weight: 1, timeout: 8_000, run: () => imageDecoded('/__missing.png') });
  }
  return tasks;
}
