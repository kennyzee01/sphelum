/**
 * Case-study films: the visitor's sound choice, kept for the session and shared by every film,
 * and the one film playing (starting another pauses it, so two soundtracks never overlap).
 */

const KEY = 'cs-film-sound';

let on = true;
try {
  on = sessionStorage.getItem(KEY) !== 'off';
} catch {
  // Storage unavailable: the choice lasts as long as the page.
}

const listeners = new Set<(on: boolean) => void>();
let playing: HTMLVideoElement | null = null;

export const filmSound = {
  /** Whether the visitor wants sound (on until they mute). */
  get: () => on,
  set(next: boolean) {
    on = next;
    try {
      sessionStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      // As above.
    }
    listeners.forEach((l) => l(next));
  },
  subscribe(l: (on: boolean) => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  /** Called as a film starts: the one playing before it pauses. */
  claim(video: HTMLVideoElement) {
    if (playing && playing !== video && !playing.paused) playing.pause();
    playing = video;
  },
};
