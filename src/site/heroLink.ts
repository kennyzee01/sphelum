/**
 * The link between the site navigation's Works overlay and the hero level: the overlay can
 * send the character to a featured project's block, and shows which one the level is on.
 */

type Listener = (index: number) => void;

let goTo: Listener | null = null;
const listeners = new Set<Listener>();

export const heroLink = {
  /** The featured project the hero's panel is showing. */
  current: 0,
  /** True while the Works overlay is open: the hero's arrow keys stand down. */
  overlayOpen: false,

  setCurrent(index: number) {
    this.current = index;
    listeners.forEach((l) => l(index));
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },

  /** Registered by the hero; returns its cleanup. */
  onGoTo(handler: Listener) {
    goTo = handler;
    return () => {
      if (goTo === handler) goTo = null;
    };
  },
  goTo(index: number) {
    goTo?.(index);
  },
};
