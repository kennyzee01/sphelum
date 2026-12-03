/**
 * Entrance, WELCOME reveal and the exit hand-off. Kept apart from the component so
 * the choreography reads top to bottom as a score.
 */
import gsap from 'gsap';

export interface PreloaderElements {
  root: HTMLElement;
  screen: HTMLElement;
  board: HTMLElement;
  beam: HTMLElement;
  indicator: HTMLElement;
  welcome: HTMLElement;
}

const parts = (welcome: HTMLElement) => ({
  chars: welcome.querySelectorAll<HTMLElement>('.welcome__char'),
  word: welcome.querySelector<HTMLElement>('.welcome__word')!,
  caption: welcome.querySelector<HTMLElement>('.welcome__caption')!,
  pool: welcome.querySelector<HTMLElement>('.welcome__pool')!,
});

/** PHASE 01: the tube warms up, the board grid surfaces, the readout comes online. */
export function playIntro(el: PreloaderElements, reduced: boolean) {
  const tl = gsap.timeline();
  if (reduced) {
    return tl
      .fromTo(el.screen, { opacity: 0 }, { opacity: 1, duration: 0.4 })
      .set(el.board, { '--reveal': '160%' }, 0)
      .fromTo(el.indicator, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1);
  }
  // Power-on mirrors the exit: a bright scanline opens into the picture (transforms only).
  return tl
    .set(el.beam, { opacity: 1 })
    .fromTo(el.screen, { opacity: 1, scaleX: 0.6, scaleY: 0.004 }, { scaleX: 1, duration: 0.22, ease: 'power3.out' })
    .to(el.screen, { scaleY: 1, duration: 0.65, ease: 'expo.out' }, 0.18)
    .to(el.beam, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.22)
    .fromTo(el.board, { '--reveal': '0%' }, { '--reveal': '160%', duration: 2, ease: 'power2.out' }, 0.25)
    .fromTo(el.indicator, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.55);
}

/** PHASE 03: WELCOME rises out of the board once the first pieces have landed. */
export function revealWelcome(welcome: HTMLElement, reduced: boolean) {
  const { chars, word, caption, pool } = parts(welcome);
  const tl = gsap.timeline();
  tl.set(welcome, { visibility: 'visible' });
  if (reduced) {
    return tl.fromTo([word, caption, pool], { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.1 });
  }
  return tl
    .fromTo(pool, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
    .fromTo(chars, { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.05 }, 0.05)
    .fromTo(word, { letterSpacing: '0.16em' }, { letterSpacing: '0.02em', duration: 1.6, ease: 'expo.out' }, 0)
    .fromTo(caption, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.55);
}

/**
 * PHASE 05: the board line-clears (driven by the engine), WELCOME lifts away, then
 * the tube powers off: the picture collapses to a bright scanline and then to a dot,
 * leaving black glass for the next section to switch on.
 */
export async function playExit(el: PreloaderElements, clearBoard: () => Promise<void>, reduced: boolean, onHandoff: () => void) {
  const { chars, caption, pool } = parts(el.welcome);

  if (reduced) {
    await Promise.all([
      clearBoard(),
      gsap.to([el.welcome, el.indicator], { opacity: 0, duration: 0.35 }),
    ]);
    onHandoff();
    await gsap.to(el.root, { opacity: 0, duration: 0.5, ease: 'power1.inOut' });
    return;
  }

  const lift = gsap
    .timeline()
    .to(el.indicator, { opacity: 0, y: 8, duration: 0.45, ease: 'power2.in' }, 0)
    .to(caption, { opacity: 0, duration: 0.3 }, 0.15)
    .to(chars, { yPercent: -115, duration: 0.6, ease: 'power3.in', stagger: { each: 0.04, from: 'center' } }, 0.5)
    .to(pool, { opacity: 0, duration: 0.6 }, 0.6);

  await Promise.all([clearBoard(), lift]);
  onHandoff();

  await gsap
    .timeline()
    .to(el.beam, { opacity: 1, duration: 0.12, ease: 'power2.in' }, 0.16)
    .to(el.screen, { scaleY: 0.004, duration: 0.28, ease: 'power4.in' }, 0)
    .to(el.screen, { scaleX: 0, duration: 0.24, ease: 'power3.in' }, 0.32)
    .to(el.root, { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0.5);
}
