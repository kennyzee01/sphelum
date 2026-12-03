import { canvas, getAtlas } from '../hero/game/sprites';

/**
 * The castle at the end of the road: original pixel art, built from the level's own brick
 * tile. Five tiles wide: a crenellated keep on a crenellated base, two slit windows and an
 * arched door. The door is cut out, so the room behind it (lit by the CSS) shows through.
 */

export const CASTLE_W = 80;
export const CASTLE_H = 88;
/** The doorway, in art pixels: its left edge, width, and the top of its arch. */
export const DOOR = { x: 32, w: 16, top: 60 };

function inside(x: number, y: number) {
  // Keep: x 20–60 from y 8, with three merlons above it.
  const keep = x >= 20 && x < 60 && y >= 8 && y < 40;
  const keepMerlon = y >= 0 && y < 8 && [20, 36, 52].some((m) => x >= m && x < m + 8);
  // Base: the full width from y 40, with five merlons above it.
  const base = y >= 40 && y < CASTLE_H;
  const baseMerlon = y >= 32 && y < 40 && [0, 18, 36, 54, 72].some((m) => x >= m && x < m + 8);
  return keep || keepMerlon || base || baseMerlon;
}

function opening(x: number, y: number) {
  // The door: straight jambs under a round arch.
  const cx = DOOR.x + DOOR.w / 2;
  const r = DOOR.w / 2;
  const door = x >= DOOR.x && x < DOOR.x + DOOR.w && (y >= DOOR.top + r || (x + 0.5 - cx) ** 2 + (y + 0.5 - (DOOR.top + r)) ** 2 <= r * r);
  // Slit windows in the keep, each with a rounded head.
  const slit = (wx: number) => x >= wx && x < wx + 4 && y >= 17 && y < 30 && !(y === 17 && (x === wx || x === wx + 3));
  return door || slit(28) || slit(48);
}

let castle: HTMLCanvasElement | null = null;

export function getCastle() {
  if (castle) return castle;
  const brick = getAtlas().brick;
  const c = canvas(CASTLE_W, CASTLE_H);
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < CASTLE_H; y += 16) for (let x = 0; x < CASTLE_W; x += 16) ctx.drawImage(brick, x, y);
  const img = ctx.getImageData(0, 0, CASTLE_W, CASTLE_H);
  for (let y = 0; y < CASTLE_H; y++) {
    for (let x = 0; x < CASTLE_W; x++) {
      const i = (y * CASTLE_W + x) * 4;
      if (!inside(x, y) || opening(x, y)) {
        img.data[i + 3] = 0;
        continue;
      }
      // A dark line around every opening and along the top of each merlon: depth.
      const edge = opening(x - 1, y) || opening(x + 1, y) || opening(x, y - 1) || !inside(x, y - 1);
      if (edge) {
        img.data[i] = 0x3b;
        img.data[i + 1] = 0x14;
        img.data[i + 2] = 0x05;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
