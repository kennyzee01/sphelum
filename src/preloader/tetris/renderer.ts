/**
 * Canvas renderer for dimensional tetrominoes.
 *
 * The board is a flat plane viewed by a single camera hovering above the composition
 * centre (the vanishing point). Every cell is a short bevelled cube; projecting its
 * top face with  p' = vp + (p − vp) · camZ / (camZ − z)  pushes it slightly outward,
 * revealing the side faces that point toward the centre, the radial depth of the
 * Tetris key art, without a WebGL stack.
 */
import type { Composition, PieceDef } from './composition';

export interface Geometry {
  width: number;
  height: number;
  cell: number;
  ox: number;
  oy: number;
  vpx: number;
  vpy: number;
  /** Camera height in px. */
  camZ: number;
  /** Cube height in px. */
  depth: number;
}

export interface CellFx {
  flash: number;
  scale: number;
}

export interface PieceState {
  def: PieceDef;
  status: 'waiting' | 'falling' | 'landed';
  /** Vertical offset from the landing position, in cells (negative = above). */
  y: number;
  /** Elevation above the board, in cells. */
  z: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  /** 0 → 1 across the fall; drives the target-cell anticipation glow. */
  fall: number;
  cells: CellFx[];
}

export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  age: number;
}

export interface Pulse {
  piece: PieceDef;
  age: number;
  life: number;
}

/* ------------------------------------------------------------------ colour */

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const css = ([r, g, b]: RGB, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

const WHITE: RGB = [255, 255, 255];
const INK: RGB = [8, 8, 12];

/** Light arrives from the upper left, mostly from above, like the key art. */
const LIGHT_X = -0.5;
const LIGHT_Y = -0.866;

/** Colour cache keyed by hex + quantised light incidence: keeps per-frame string churn low. */
const colourCache = new Map<string, string>();

function sideColour(hex: string, incidence: number): string {
  const q = Math.round(incidence * 16);
  const key = `s${hex}${q}`;
  let c = colourCache.get(key);
  if (!c) {
    const i = q / 16;
    // Lit sides stay close to the base; sides turned away fall into a deep, saturated shade.
    const base = hexToRgb(hex);
    c = css(i > 0 ? mix(base, WHITE, i * 0.08) : mix(base, INK, 0.3 - i * 0.32));
    colourCache.set(key, c);
  }
  return c;
}

function bevelColour(hex: string, incidence: number): string {
  const q = Math.round(incidence * 16);
  const key = `b${hex}${q}`;
  let c = colourCache.get(key);
  if (!c) {
    const i = q / 16;
    const base = hexToRgb(hex);
    c = css(i > 0 ? mix(base, WHITE, 0.12 + i * 0.4) : mix(base, INK, 0.08 - i * 0.3));
    colourCache.set(key, c);
  }
  return c;
}

function faceStops(hex: string): [string, string, string] {
  const key = `f${hex}`;
  let c = colourCache.get(key);
  if (!c) {
    const base = hexToRgb(hex);
    c = [css(mix(base, WHITE, 0.2)), css(base), css(mix(base, INK, 0.1))].join('|');
    colourCache.set(key, c);
  }
  return c.split('|') as [string, string, string];
}

/* -------------------------------------------------------------- projection */

const pts = new Float64Array(16); // 8 projected points (base 0-3, top 4-7)

function project(g: Geometry, x: number, y: number, z: number, out: Float64Array, i: number) {
  const k = g.camZ / (g.camZ - z);
  out[i] = g.vpx + (x - g.vpx) * k;
  out[i + 1] = g.vpy + (y - g.vpy) * k;
}

interface DrawCell {
  piece: PieceState;
  index: number;
  order: number;
}

const drawList: DrawCell[] = [];
const local = new Float64Array(8); // 4 rotated base corners, board px

/** Computes the four base corners of a cell in board pixels, honouring every transform. */
function cellCorners(g: Geometry, p: PieceState, i: number) {
  const { def } = p;
  const [c, r] = def.cells[i];
  const fx = p.cells[i];
  const cos = Math.cos(p.rot);
  const sin = Math.sin(p.rot);
  const bottom = def.maxRow + 1 - def.pivotY;
  const ccx = c + 0.5 - def.pivotX;
  const ccy = r + 0.5 - def.pivotY;
  for (let k = 0; k < 4; k++) {
    // Corners clockwise on screen: TL, TR, BR, BL.
    let lx = ccx + (k === 1 || k === 2 ? 0.5 : -0.5) * fx.scale;
    let ly = ccy + (k >= 2 ? 0.5 : -0.5) * fx.scale;
    lx *= p.sx;
    ly = bottom + (ly - bottom) * p.sy;
    const rx = lx * cos - ly * sin;
    const ry = lx * sin + ly * cos;
    local[k * 2] = g.ox + (def.pivotX + rx) * g.cell;
    local[k * 2 + 1] = g.oy + (def.pivotY + ry + p.y) * g.cell;
  }
}

function path(ctx: CanvasRenderingContext2D, a: number, b: number, c: number, d: number, src = pts) {
  ctx.beginPath();
  ctx.moveTo(src[a], src[a + 1]);
  ctx.lineTo(src[b], src[b + 1]);
  ctx.lineTo(src[c], src[c + 1]);
  ctx.lineTo(src[d], src[d + 1]);
  ctx.closePath();
}

const inner = new Float64Array(8);

function drawCube(ctx: CanvasRenderingContext2D, g: Geometry, p: PieceState, i: number) {
  const fx = p.cells[i];
  if (fx.scale <= 0.01) return;
  cellCorners(g, p, i);
  const zb = p.z * g.cell;
  const zt = zb + g.depth * fx.scale;
  for (let k = 0; k < 4; k++) {
    project(g, local[k * 2], local[k * 2 + 1], zb, pts, k * 2);
    project(g, local[k * 2], local[k * 2 + 1], zt, pts, 8 + k * 2);
  }
  const hex = p.def.color;
  ctx.globalAlpha = p.alpha;

  // Side walls facing the camera.
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    const a = k * 2;
    const b = ((k + 1) % 4) * 2;
    const ex = local[b] - local[a];
    const ey = local[b + 1] - local[a + 1];
    const len = Math.hypot(ex, ey) || 1;
    const nx = ey / len;
    const ny = -ex / len;
    const mx = (local[a] + local[b]) / 2;
    const my = (local[a + 1] + local[b + 1]) / 2;
    if ((g.vpx - mx) * nx + (g.vpy - my) * ny <= 0) continue;
    path(ctx, a, b, 8 + b, 8 + a);
    ctx.fillStyle = sideColour(hex, nx * LIGHT_X + ny * LIGHT_Y);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.stroke();
  }

  // Top face: bevel ring + inner face.
  const tcx = (pts[8] + pts[10] + pts[12] + pts[14]) / 4;
  const tcy = (pts[9] + pts[11] + pts[13] + pts[15]) / 4;
  const bevel = 0.76;
  for (let k = 0; k < 4; k++) {
    inner[k * 2] = tcx + (pts[8 + k * 2] - tcx) * bevel;
    inner[k * 2 + 1] = tcy + (pts[9 + k * 2] - tcy) * bevel;
  }
  for (let k = 0; k < 4; k++) {
    const a = 8 + k * 2;
    const b = 8 + ((k + 1) % 4) * 2;
    const ex = pts[b] - pts[a];
    const ey = pts[b + 1] - pts[a + 1];
    const len = Math.hypot(ex, ey) || 1;
    const inc = (ey / len) * LIGHT_X + (-ex / len) * LIGHT_Y;
    ctx.beginPath();
    ctx.moveTo(pts[a], pts[a + 1]);
    ctx.lineTo(pts[b], pts[b + 1]);
    ctx.lineTo(inner[b - 8], inner[b - 7]);
    ctx.lineTo(inner[a - 8], inner[a - 7]);
    ctx.closePath();
    ctx.fillStyle = bevelColour(hex, inc);
    ctx.fill();
    ctx.strokeStyle = bevelColour(hex, inc);
    ctx.stroke(); // seals hairline seams between trapezoids
  }

  const [hi, mid, lo] = faceStops(hex);
  const grad = ctx.createLinearGradient(inner[0], inner[1], inner[4], inner[5]);
  grad.addColorStop(0, hi);
  grad.addColorStop(0.55, mid);
  grad.addColorStop(1, lo);
  path(ctx, 0, 2, 4, 6, inner);
  ctx.fillStyle = grad;
  ctx.fill();

  // Specular: a fine glint along the lit outer edges and a soft sheen in the corner.
  ctx.beginPath();
  ctx.moveTo(pts[14], pts[15]);
  ctx.lineTo(pts[8], pts[9]);
  ctx.lineTo(pts[10], pts[11]);
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.stroke();

  // Crisp outline so neighbouring cubes read as separate blocks.
  path(ctx, 8, 10, 12, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.stroke();

  if (fx.flash > 0) {
    ctx.globalAlpha = p.alpha * fx.flash;
    ctx.fillStyle = '#fffaf0';
    path(ctx, 8, 10, 12, 14);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShadow(ctx: CanvasRenderingContext2D, g: Geometry, p: PieceState, i: number) {
  const fx = p.cells[i];
  if (fx.scale <= 0.01) return;
  cellCorners(g, p, i);
  // Shadows fall down-right of the light and spread/soften as the piece is lifted.
  const lift = p.z;
  const off = (0.1 + lift * 0.35) * g.cell;
  ctx.globalAlpha = p.alpha * 0.55 * Math.max(0.25, 1 - lift * 0.4);
  ctx.beginPath();
  for (let k = 0; k < 4; k++) {
    const x = local[k * 2] + off * 0.55;
    const y = local[k * 2 + 1] + off;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws one frame of the live layer. Settled pieces live on their own canvas (repainted only when a
 * piece settles), so per frame we only paint what is actually moving: on integrated
 * GPUs, re-filling ~100 bevelled cubes every frame halved the frame rate.
 */
export function drawPieces(
  ctx: CanvasRenderingContext2D,
  g: Geometry,
  pieces: PieceState[],
  pulses: Pulse[],
  sparks: Spark[],
  settled: Set<PieceState>,
) {
  ctx.clearRect(0, 0, g.width, g.height);

  // Anticipation glow on target cells while a piece is inbound, then a landing pulse.
  for (const p of pieces) {
    if (p.status !== 'falling' || p.fall <= 0) continue;
    strokeCells(ctx, g, p.def, p.def.color, 0.08 + p.fall * 0.32, 0);
  }
  for (const pulse of pulses) {
    const t = pulse.age / pulse.life;
    const a = (1 - t) * (1 - t);
    strokeCells(ctx, g, pulse.piece, pulse.piece.color, a * 0.9, a * 0.16, t * 0.12);
  }

  drawSolids(ctx, g, settled.size ? pieces.filter((p) => !settled.has(p)) : pieces);

  if (sparks.length) {
    ctx.fillStyle = '#fffdf6';
    for (const s of sparks) {
      ctx.globalAlpha = Math.max(0, 1 - s.age / s.life) * 0.9;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }
}

/** Shadows then cubes, painter-sorted far-to-near from the vanishing point. */
export function drawSolids(ctx: CanvasRenderingContext2D, g: Geometry, pieces: PieceState[]) {
  drawList.length = 0;
  for (const p of pieces) {
    if (p.status === 'waiting' || p.alpha <= 0) continue;
    const lift = p.status === 'falling' ? 1e6 * (1 + p.z) : 0; // airborne pieces paint last
    for (let i = 0; i < 4; i++) {
      const [c, r] = p.def.cells[i];
      const cx = g.ox + (c + 0.5) * g.cell - g.vpx;
      const cy = g.oy + (r + 0.5 + p.y) * g.cell - g.vpy;
      drawList.push({ piece: p, index: i, order: lift - (cx * cx + cy * cy) });
    }
  }
  drawList.sort((a, b) => a.order - b.order);

  ctx.fillStyle = 'rgba(0,0,0,1)';
  for (const d of drawList) drawShadow(ctx, g, d.piece, d.index);
  ctx.globalAlpha = 1;
  for (const d of drawList) drawCube(ctx, g, d.piece, d.index);
}

function strokeCells(
  ctx: CanvasRenderingContext2D,
  g: Geometry,
  def: PieceDef,
  hex: string,
  strokeAlpha: number,
  fillAlpha: number,
  grow = 0,
) {
  const rgb = hexToRgb(hex);
  const inset = g.cell * (0.08 - grow);
  const size = g.cell - inset * 2;
  const radius = g.cell * 0.08;
  ctx.lineWidth = 1;
  for (const [c, r] of def.cells) {
    const x = g.ox + c * g.cell + inset;
    const y = g.oy + r * g.cell + inset;
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, radius);
    if (fillAlpha > 0) {
      ctx.fillStyle = css(rgb, fillAlpha);
      ctx.fill();
    }
    ctx.strokeStyle = css(rgb, strokeAlpha);
    ctx.stroke();
  }
}

/** Static layer: the faint board grid and the ghost outlines of every landing slot. */
export function drawBoard(ctx: CanvasRenderingContext2D, g: Geometry, comp: Composition) {
  ctx.clearRect(0, 0, g.width, g.height);
  const { cell, ox, oy } = g;

  // Board grid, extended past the composition and faded radially into the vignette.
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  const startX = ox - Math.ceil(ox / cell) * cell;
  const startY = oy - Math.ceil(oy / cell) * cell;
  for (let x = startX; x <= g.width; x += cell) {
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, g.height);
  }
  for (let y = startY; y <= g.height; y += cell) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(g.width, Math.round(y) + 0.5);
  }
  ctx.stroke();

  const reach = Math.hypot(g.width, g.height) * 0.6;
  const fade = ctx.createRadialGradient(g.vpx, g.vpy, reach * 0.15, g.vpx, g.vpy, reach);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0.15)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, g.width, g.height);
  ctx.globalCompositeOperation = 'source-over';

  // Grid intersections inside the composition get a tiny registration dot.
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  for (let r = 0; r <= comp.rows; r++) {
    for (let c = 0; c <= comp.cols; c++) {
      ctx.fillRect(Math.round(ox + c * cell) - 0.5, Math.round(oy + r * cell) - 0.5, 1.5, 1.5);
    }
  }

  // Ghost cells: the exact silhouettes the falling pieces will fill.
  const inset = cell * 0.08;
  const radius = cell * 0.08;
  for (const p of comp.pieces) {
    for (const [c, r] of p.cells) {
      ctx.beginPath();
      ctx.roundRect(ox + c * cell + inset, oy + r * cell + inset, cell - inset * 2, cell - inset * 2, radius);
      ctx.fillStyle = 'rgba(255,255,255,0.01)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.065)';
      ctx.stroke();
    }
  }
}
