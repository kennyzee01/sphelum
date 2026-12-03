/**
 * Turns "go to project N" into a sequence of platformer moves and drives the
 * Character through them: walk, hop onto the brick row, step off a ledge, and jump
 * to head-butt a block from underneath. Moves are physically simulated, so the
 * planner only chooses inputs (take-off points and velocities), never positions.
 */
import { BODY_H, BODY_W, Character, GRAVITY, WALK_SPEED, type Solid } from './character';
import type { Level, ProjectBlock } from './level';

export type Move =
  | { kind: 'walk'; x: number; speed?: number }
  | { kind: 'board' }
  | { kind: 'hit'; block: ProjectBlock }
  /** A ballistic jump that lands with the feet at (x, y), e.g. onto a ledge outside the level. */
  | { kind: 'leap'; x: number; y: number };

/** Extra height above the block's underside, so the head connects firmly. */
const HIT_OVERSHOOT = 0.4;
/** How far above the platform the feet peak when hopping onto it. */
const BOARD_CLEARANCE = 1.15;
/** Apex above the higher end of a leap. */
const LEAP_CLEARANCE = 1.6;

export class Director {
  private queue: Move[] = [];
  private active: Move | null = null;
  private airborneMove = false;

  constructor(
    private hero: Character,
    private level: Level,
    private solids: Solid[],
  ) {}

  get busy() {
    return this.active !== null || this.queue.length > 0;
  }

  /** Plans a route from wherever the character is now to underneath `block`. */
  plan(block: ProjectBlock) {
    const { hero, level } = this;
    const p = level.platform;
    const onPlatform = hero.y >= p.y + p.h - 1e-3;
    const moves: Move[] = [];

    if (block.fromPlatform) {
      if (!onPlatform) moves.push({ kind: 'walk', x: level.board.from }, { kind: 'board' });
    } else if (onPlatform) {
      moves.push({ kind: 'walk', x: this.exitFor(block) });
    }
    moves.push({ kind: 'walk', x: block.x + block.w / 2 }, { kind: 'hit', block });
    this.queue = moves;
    this.active = null;
  }

  /** Replaces the current route with explicit moves (scripted travel outside the level). */
  route(moves: Move[]) {
    this.queue = moves;
    this.active = null;
  }

  /** Puts the character down at a point without travel (relayout, reduced motion). */
  stand(x: number, y: number) {
    this.hero.x = x;
    this.hero.y = y;
    this.hero.vx = this.hero.vy = this.hero.intent = 0;
    this.hero.grounded = true;
    this.queue = [];
    this.active = null;
  }

  /** Teleports underneath a block (reduced motion): no travel, no jump. */
  place(block: ProjectBlock) {
    const p = this.level.platform;
    this.hero.x = block.x + block.w / 2;
    this.hero.y = block.fromPlatform ? p.y + p.h : 0;
    this.hero.vx = this.hero.vy = this.hero.intent = 0;
    this.hero.grounded = true;
    this.queue = [];
    this.active = null;
  }

  /** Advances the current move. Call once per physics step, before Character.step. */
  update() {
    if (!this.active) {
      this.active = this.queue.shift() ?? null;
      this.airborneMove = false;
      if (!this.active) return;
    }
    const move = this.active;
    const hero = this.hero;

    switch (move.kind) {
      case 'walk': {
        const dx = move.x - hero.x;
        if (Math.abs(dx) < 0.015 && Math.abs(hero.vx) < 0.35 && hero.grounded) {
          hero.x = move.x;
          hero.vx = hero.intent = 0;
          this.active = null;
          return;
        }
        // Ease into the destination: top speed until the braking distance, then slow.
        const speed = Math.min(move.speed ?? WALK_SPEED, Math.sqrt(2 * 40 * Math.abs(dx)));
        hero.intent = Math.sign(dx) * speed;
        return;
      }
      case 'board': {
        if (!this.airborneMove) {
          if (!hero.grounded) return;
          const p = this.level.platform;
          const top = p.y + p.h;
          const apex = top + BOARD_CLEARANCE;
          const vy = Math.sqrt(2 * GRAVITY * apex);
          const flight = vy / GRAVITY + Math.sqrt((2 * BOARD_CLEARANCE) / GRAVITY);
          hero.jump(vy, (this.level.board.to - hero.x) / flight);
          this.airborneMove = true;
          return;
        }
        if (hero.grounded) this.active = null;
        return;
      }
      case 'leap': {
        if (!this.airborneMove) {
          if (!hero.grounded) return;
          const apex = Math.max(hero.y, move.y) + LEAP_CLEARANCE;
          const vy = Math.sqrt(2 * GRAVITY * (apex - hero.y));
          const flight = vy / GRAVITY + Math.sqrt((2 * (apex - move.y)) / GRAVITY);
          hero.jump(vy, (move.x - hero.x) / flight);
          this.airborneMove = true;
          return;
        }
        if (hero.grounded) this.active = null;
        return;
      }
      case 'hit': {
        if (!this.airborneMove) {
          if (!hero.grounded) return;
          const rise = move.block.y - (hero.y + BODY_H) + HIT_OVERSHOOT;
          hero.jump(Math.sqrt(2 * GRAVITY * Math.max(0.5, rise)), 0);
          this.airborneMove = true;
          return;
        }
        if (hero.grounded) this.active = null;
        return;
      }
    }
  }

  /**
   * Picks the platform edge to step off from: the one nearest the target whose
   * path is not blocked by anything at body height.
   */
  private exitFor(block: ProjectBlock) {
    const p = this.level.platform;
    const top = p.y + p.h;
    const margin = BODY_W / 2 + 0.1;
    const exits = [p.x - margin, p.x + p.w + margin];
    const clear = (x: number) =>
      !this.solids.some((s) => {
        const lo = Math.min(x, p.x + p.w / 2) - BODY_W / 2;
        const hi = Math.max(x, p.x + p.w / 2) + BODY_W / 2;
        return s.x < hi && s.x + s.w > lo && s.y < top + BODY_H && s.y + s.h > top;
      });
    const target = block.x + block.w / 2;
    const options = exits.filter(clear).sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    return options[0] ?? exits[0];
  }
}
