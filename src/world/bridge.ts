/**
 * The hero and the sections after it share one world: one canvas, one character.
 * The hero registers itself here; later sections look it up to extend that world
 * (attach a scene, steer the character between environments, lay DOM over the stage).
 */
import type { HeroGame } from '../hero/game/HeroGame';

export interface HeroWorld {
  game: HeroGame;
  /** The hero section element. Children marked [data-world-exit] leave when a scene takes over. */
  root: HTMLElement;
  /** An empty layer over the stage for a scene's DOM (portal target). */
  slot: HTMLElement;
}

let current: HeroWorld | null = null;
const listeners = new Set<(world: HeroWorld | null) => void>();

export const heroWorld = {
  get: () => current,
  set(world: HeroWorld | null) {
    current = world;
    listeners.forEach((fn) => fn(world));
  },
  subscribe(fn: (world: HeroWorld | null) => void) {
    listeners.add(fn);
    fn(current);
    return () => {
      listeners.delete(fn);
    };
  },
};
