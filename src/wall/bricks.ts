/**
 * Wall bricks: the hero's brick block, redrawn in several tones so a large wall
 * reads as built from individual blocks rather than one repeated texture.
 */
import { TILE } from '../hero/game/sprites';

export interface WallAtlas {
  /** Body bricks in slightly different tones and wear. */
  bricks: HTMLCanvasElement[];
  /** Top course: the same bricks catching more light on their upper lip. */
  caps: HTMLCanvasElement[];
}

/** Small deterministic hash → 0..1, so a wall looks the same on every visit. */
export function hash(x: number, y: number, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = TILE;
  c.height = TILE;
  return c;
}

interface Tone {
  fill: string;
  light: string;
  mortar: string;
  speck: string;
}

const TONES: Tone[] = [
  { fill: '#c4502a', light: '#e8875a', mortar: '#3b1405', speck: '#a8411f' },
  { fill: '#bb4a26', light: '#e07d52', mortar: '#381304', speck: '#9f3c1c' },
  { fill: '#c95a32', light: '#ee9265', mortar: '#3d1606', speck: '#ad4a26' },
  { fill: '#b54522', light: '#d9774c', mortar: '#341103', speck: '#983717' },
  { fill: '#c1532e', light: '#e98a5e', mortar: '#3a1405', speck: '#b04a25' },
];

function brickTile(tone: Tone, seed: number, cap: boolean) {
  const c = canvas();
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = tone.fill;
  ctx.fillRect(0, 0, TILE, TILE);
  // A little wear: a few darker specks, different per variant.
  ctx.fillStyle = tone.speck;
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(hash(i, seed, 3) * TILE);
    const y = Math.floor(hash(seed, i, 7) * TILE);
    if (y % 4 !== 3) ctx.fillRect(x, y, 1, 1);
  }
  for (let row = 0; row < 4; row++) {
    const y = row * 4;
    ctx.fillStyle = cap && row === 0 ? '#ffc29e' : tone.light;
    ctx.fillRect(0, y, TILE, 1);
    ctx.fillStyle = tone.mortar;
    ctx.fillRect(0, y + 3, TILE, 1);
    const offset = row % 2 ? 3 : 7;
    ctx.fillRect(offset, y, 1, 3);
    ctx.fillRect(offset + 8, y, 1, 3);
    // Bevel: a highlight on each brick's left end.
    ctx.fillStyle = tone.light;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(offset + 1, y + 1, 1, 2);
    ctx.fillRect((offset + 9) % TILE, y + 1, 1, 2);
    ctx.globalAlpha = 1;
  }
  return c;
}

let atlas: WallAtlas | null = null;

export function getWallAtlas(): WallAtlas {
  if (atlas) return atlas;
  atlas = {
    bricks: TONES.map((t, i) => brickTile(t, i + 1, false)),
    caps: TONES.map((t, i) => brickTile(t, i + 11, true)),
  };
  return atlas;
}
