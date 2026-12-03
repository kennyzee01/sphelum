/**
 * The playable character: a small platformer body (gravity, acceleration, box
 * collisions) plus sprite-frame selection. It is steered by inputs from the
 * Director rather than tweened, so every walk, jump and landing is simulated.
 */
import type { Box } from './level';
import type { HeroFrame } from './sprites';

export const GRAVITY = 62; // tiles / s²
export const WALK_SPEED = 6.2; // tiles / s
const ACCEL = 34;
const BRAKE = 46;

export const BODY_W = 0.72;
export const BODY_H = 1.25;

export interface Solid extends Box {
  /** Present when the solid is a project block. */
  project?: number;
}

export interface CharacterEvents {
  onHeadHit: (solid: Solid) => void;
  onLand: (impactSpeed: number) => void;
}

export class Character {
  x: number;
  y = 0;
  vx = 0;
  vy = 0;
  grounded = true;
  facing: 1 | -1 = 1;
  /** Desired horizontal speed while grounded (set by the Director). */
  intent = 0;
  private stride = 0;
  private idleTime = 0;

  constructor(x: number) {
    this.x = x;
  }

  jump(vy: number, vx: number) {
    this.vy = vy;
    this.vx = vx;
    this.intent = 0; // momentum carries the jump; braking resumes on landing
    this.grounded = false;
    if (vx) this.facing = vx > 0 ? 1 : -1;
  }

  step(dt: number, solids: Solid[], events: CharacterEvents) {
    // Horizontal: accelerate toward intent on the ground, keep momentum in the air.
    if (this.grounded) {
      const target = this.intent;
      const rate = Math.abs(target) > Math.abs(this.vx) ? ACCEL : BRAKE;
      const dv = target - this.vx;
      this.vx += Math.sign(dv) * Math.min(Math.abs(dv), rate * dt);
    }
    if (Math.abs(this.vx) > 0.05) this.facing = this.vx > 0 ? 1 : -1;

    this.x += this.vx * dt;
    for (const s of solids) {
      if (!this.overlaps(s)) continue;
      // Side contact: shouldn't happen on planned paths, but never pass through walls.
      this.x = this.vx > 0 ? s.x - BODY_W / 2 - 1e-4 : s.x + s.w + BODY_W / 2 + 1e-4;
      this.vx = 0;
    }

    // Vertical.
    const wasGrounded = this.grounded;
    const fallSpeed = -this.vy;
    this.vy -= GRAVITY * dt;
    this.y += this.vy * dt;
    this.grounded = false;
    for (const s of solids) {
      if (!this.overlaps(s)) continue;
      if (this.vy > 0) {
        this.y = s.y - BODY_H - 1e-4;
        this.vy = 0;
        events.onHeadHit(s);
      } else {
        this.y = s.y + s.h;
        this.vy = 0;
        this.grounded = true;
      }
    }
    if (this.y <= 0) {
      this.y = 0;
      this.vy = 0;
      this.grounded = true;
    }
    if (this.grounded && !wasGrounded) {
      events.onLand(fallSpeed);
    }

    if (this.grounded && Math.abs(this.vx) > 0.1) this.stride += Math.abs(this.vx) * dt;
    else this.stride = 0;
    this.idleTime = this.grounded && Math.abs(this.vx) < 0.1 ? this.idleTime + dt : 0;
  }

  /** True when standing on something solid (or the ground) at the current x. */
  supported(solids: Solid[]) {
    if (this.y <= 1e-3) return true;
    return solids.some(
      (s) => Math.abs(s.y + s.h - this.y) < 1e-3 && this.x + BODY_W / 2 > s.x && this.x - BODY_W / 2 < s.x + s.w,
    );
  }

  /** Drop off a ledge once the feet no longer rest on anything. */
  checkSupport(solids: Solid[]) {
    if (this.grounded && !this.supported(solids)) this.grounded = false;
  }

  get frame(): HeroFrame {
    if (!this.grounded) return 'jump';
    if (Math.abs(this.vx) > 0.1) return Math.floor(this.stride / 0.42) % 2 ? 'walkB' : 'walkA';
    // An occasional blink keeps the idle pose alive.
    return this.idleTime % 3.6 > 3.45 ? 'blink' : 'idle';
  }

  private overlaps(s: Box) {
    return (
      this.x + BODY_W / 2 > s.x &&
      this.x - BODY_W / 2 < s.x + s.w &&
      this.y + BODY_H > s.y &&
      this.y < s.y + s.h
    );
  }
}
