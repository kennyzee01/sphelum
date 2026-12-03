/**
 * Draws a wall plan at any point of its construction (build = 0 → nothing,
 * build = 1 → complete). Deterministic for a given build value, so a scroll-scrubbed
 * timeline can run it forwards and backwards.
 *
 * Construction order, bottom course first:
 *   foundation – the first course rises out of the ground the wall stands on
 *   courses    – later blocks drop in from above with a small drift and snap
 *   channel    – its dark opening appears as the courses around it close
 */
import { getAtlas, TILE } from '../hero/game/sprites';
import { getWallAtlas, hash } from './bricks';
import type { WallPlan } from './layout';

/** When each course starts (as a fraction of build) and how long a block takes. */
const COURSE_SPREAD = 0.72;
const BLOCK_TIME = 0.16;
/** Within a course, blocks are laid in a sweep from left to right. */
const SWEEP = 0.06;
const JITTER = 0.012;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Ease out with a small overshoot: the snap of a block landing in place. */
const snap = (t: number) => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};

export class WallPainter {
  private plan!: WallPlan;
  /** Art-pixel position of the wall's top-left corner. */
  private ox = 0;
  private oy = 0;
  private holes = new Set<number>();
  private atlas = getWallAtlas();
  private ground = getAtlas().ground;
  /**
   * bottom-up: a real construction, foundation first (the pinned transition).
   * top-down: courses arrive as they scroll into view (the standalone wall, read top first).
   */
  order: 'bottom-up' | 'top-down' = 'bottom-up';

  layout(plan: WallPlan, ox: number, oy: number) {
    this.plan = plan;
    this.ox = ox;
    this.oy = oy;
    this.holes.clear();
    const cut = (r: { x: number; y: number; w: number; h: number }) => {
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) this.holes.add(y * 1000 + x);
    };
    cut(plan.strip);
  }

  /** Build progress at which a recess is fully framed (its top course placed). */
  framedAt(rect: { y: number; h: number }) {
    // The opening is framed once the course that closes it is in place.
    const closing = this.order === 'bottom-up' ? rect.y - 1 : rect.y + rect.h;
    return clamp(this.courseStart(Math.max(0, Math.min(this.plan.rows - 1, closing))) + SWEEP + JITTER + BLOCK_TIME);
  }

  private courseStart(y: number) {
    const { rows } = this.plan;
    const k = this.order === 'bottom-up' ? rows - 1 - y : y;
    return (k / rows) * COURSE_SPREAD;
  }

  /**
   * @param build construction progress 0–1
   * @param groundTop art y of the ground (the foundation rises from beneath it)
   */
  draw(ctx: CanvasRenderingContext2D, build: number, groundTop: number) {
    if (build <= 0) return;
    const { plan, ox, oy, atlas } = this;
    const { rows, cols } = plan;

    // The ground under the wall lifts in a wave as it becomes the foundation.
    const wave = build / 0.14;
    if (wave < 1.6 && this.order === 'bottom-up') {
      for (let x = -1; x <= cols; x++) {
        const d = Math.abs(x - cols / 2) / (cols / 2);
        const t = clamp(wave - d * 0.6);
        const lift = Math.round(Math.sin(Math.PI * t) * 3);
        if (lift > 0) ctx.drawImage(this.ground, ox + x * TILE, groundTop - lift);
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, groundTop);
    ctx.clip();

    for (let y = rows - 1; y >= 0; y--) {
      const rb = rows - 1 - y; // course index from the bottom
      for (let x = 0; x < cols; x++) {
        const j = hash(x, y, 5);
        const start = this.courseStart(y) + (x / cols) * SWEEP + j * JITTER;
        const t = clamp((build - start) / BLOCK_TIME);
        if (t <= 0) continue;
        const px = ox + x * TILE;
        const py = oy + y * TILE;

        if (this.holes.has(y * 1000 + x)) {
          // A recess: the darkness behind the wall, there once its course has been laid.
          if (t < 0.7) continue;
          ctx.fillStyle = '#140904';
          ctx.fillRect(px, py, TILE, TILE);
          continue;
        }

        const e = snap(t);
        // The foundation rises out of the ground; every later block drops onto the course below.
        const dy = rb === 0 ? Math.round((1 - e) * TILE) : -Math.round((1 - e) * (30 + rb * 2));
        const tone = Math.floor(hash(x, y, 9) * atlas.bricks.length);
        const img = y === 0 ? atlas.caps[tone] : atlas.bricks[tone];
        ctx.drawImage(img, px, py + dy);

        // Depth: the wall's right flank casts a soft shadow onto the sky behind it.
        if (x === cols - 1 && t >= 1) {
          ctx.fillStyle = 'rgba(14, 34, 96, 0.28)';
          ctx.fillRect(px + TILE, py + (y === 0 ? 4 : 0), 4, TILE);
        }
      }
    }
    ctx.restore();

    // Recess reveals: a cut edge around each opening and a lit sill beneath it.
    const reveal = (r: { x: number; y: number; w: number; h: number }) => {
      const a = clamp((build - this.framedAt(r)) / 0.08);
      if (a <= 0) return;
      const x = ox + r.x * TILE;
      const y = oy + r.y * TILE;
      const w = r.w * TILE;
      const h = r.h * TILE;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#2a0e03';
      ctx.fillRect(x - 2, y - 2, w + 4, 2);
      ctx.fillRect(x - 2, y, 2, h);
      ctx.fillStyle = '#5a2309';
      ctx.fillRect(x + w, y, 2, h);
      ctx.fillStyle = '#ffb48a';
      ctx.fillRect(x - 2, y + h, w + 4, 1);
      ctx.fillStyle = '#7c3212';
      ctx.fillRect(x - 2, y + h + 1, w + 4, 1);
      ctx.globalAlpha = 1;
    };
    reveal(plan.strip);
  }
}
