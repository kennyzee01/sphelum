/**
 * Dev tool: proposes tetromino packings around a reserved typography zone.
 * Output is curated by hand and pasted into src/preloader/tetris/layouts.ts.
 *   node scripts/gen-layout.ts <cols> <rows> <zx> <zy> <zw> <zh> <seed> [density]
 */
import { recognise, type Cell, type PieceType } from '../src/preloader/tetris/pieces.ts';

const [cols, rows, zx, zy, zw, zh, seed0, dens] = process.argv.slice(2).map(Number);
const density = dens || 0.8;
let seed = seed0 || 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const SHAPES: Cell[][] = [];
const base: Cell[][] = [
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]],
  [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]],
  [[2, 0], [0, 1], [1, 1], [2, 1]],
];
for (const b of base) {
  let s = b;
  for (let i = 0; i < 4; i++) {
    const mc = Math.min(...s.map((c) => c[0])), mr = Math.min(...s.map((c) => c[1]));
    const n = s.map(([c, r]) => [c - mc, r - mr] as Cell);
    const key = n.map((c) => c.join()).sort().join('|');
    if (!SHAPES.some((x) => x.map((c) => c.join()).sort().join('|') === key)) SHAPES.push(n);
    s = s.map(([c, r]) => [-r, c] as Cell);
  }
}

const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill('.'));
const type: (PieceType | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));
const inZone = (c: number, r: number) => c >= zx - 1 && c < zx + zw + 1 && r >= zy - 1 && r < zy + zh + 1;
for (let r = zy; r < zy + zh; r++) for (let c = zx; c < zx + zw; c++) grid[r][c] = '#';

const ids = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('');
const counts: Record<string, number> = {};
let id = 0;
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    if (grid[r][c] !== '.' || inZone(c, r) || rand() > density) continue;
    const options: { cells: Cell[]; t: PieceType; score: number }[] = [];
    for (const s of SHAPES) {
      const anchor = s.filter((p) => p[1] === 0).sort((a, b) => a[0] - b[0])[0];
      const cells = s.map(([cc, rr]) => [cc - anchor[0] + c, rr + r] as Cell);
      if (!cells.every(([cc, rr]) => cc >= 0 && rr >= 0 && cc < cols && rr < rows && grid[rr][cc] === '.' && !inZone(cc, rr))) continue;
      const t = recognise(cells)!;
      // Every piece keeps a one-cell moat so it reads as its own silhouette.
      const touches = cells.some(([cc, rr]) =>
        [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => type[rr + dy]?.[cc + dx] != null));
      if (touches) continue;
      options.push({ cells, t, score: rand() - (counts[t] ?? 0) * 0.35 });
    }
    if (!options.length) continue;
    const best = options.sort((a, b) => b.score - a.score)[0];
    const ch = ids[id++];
    counts[best.t] = (counts[best.t] ?? 0) + 1;
    for (const [cc, rr] of best.cells) { grid[rr][cc] = ch; type[rr][cc] = best.t; }
  }
}
const filled = grid.flat().filter((x) => x !== '.' && x !== '#').length;
console.log(`seed ${seed0}  pieces ${id}  fill ${(filled / (cols * rows - zw * zh) * 100) | 0}%  ${JSON.stringify(counts)}`);
console.log(grid.map((row) => `    '${row.join('')}',`).join('\n'));
console.log(type.map((row) => '    ' + row.map((t, c) => t ?? (grid[type.indexOf(row)][c] === '#' ? '#' : '.')).join('')).join('\n'));
