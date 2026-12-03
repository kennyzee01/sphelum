/**
 * Turns an ASCII layout into a choreographed composition:
 * piece definitions, the reserved WELCOME zone, and a physically valid drop order.
 *
 * Layout legend:
 *   '.'  empty cell (still shows the faint board grid)
 *   '#'  reserved typography zone (must form one rectangle)
 *   any other character: one tetromino; its four cells share that character
 */
import { PIECE_COLORS, recognise, type Cell, type PieceType } from './pieces.ts';

export interface LayoutSource {
  name: string;
  rows: string[];
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PieceDef {
  id: string;
  type: PieceType;
  color: string;
  cells: Cell[];
  /** Bounding-box centre in grid units: the piece rotates and scales around this. */
  pivotX: number;
  pivotY: number;
  minRow: number;
  maxRow: number;
  /** Position in the drop sequence. */
  order: number;
  /** Quarter turns performed mid-air before landing. */
  spins: number;
}

export interface Composition {
  name: string;
  cols: number;
  rows: number;
  /** Reserved typography zone in grid units. */
  zone: Rect;
  /** Sorted by drop order. */
  pieces: PieceDef[];
}

export function parseLayout(src: LayoutSource): Composition {
  const rows = src.rows.length;
  const cols = src.rows[0].length;
  const groups = new Map<string, Cell[]>();
  const zoneCells: Cell[] = [];

  src.rows.forEach((line, r) => {
    if (line.length !== cols) throw new Error(`[${src.name}] row ${r} has ${line.length} cols, expected ${cols}`);
    [...line].forEach((ch, c) => {
      if (ch === '.') return;
      if (ch === '#') zoneCells.push([c, r]);
      else groups.set(ch, [...(groups.get(ch) ?? []), [c, r]]);
    });
  });

  const zone = boundsOf(zoneCells);
  if (zoneCells.length !== zone.w * zone.h) throw new Error(`[${src.name}] '#' zone must be a filled rectangle`);

  const pieces: PieceDef[] = [];
  for (const [id, cells] of groups) {
    const type = recognise(cells);
    if (!type) throw new Error(`[${src.name}] piece '${id}' is not a valid tetromino (${cells.length} cells)`);
    const b = boundsOf(cells);
    pieces.push({
      id,
      type,
      color: PIECE_COLORS[type],
      cells,
      pivotX: b.x + b.w / 2,
      pivotY: b.y + b.h / 2,
      minRow: b.y,
      maxRow: b.y + b.h - 1,
      order: 0,
      spins: 0,
    });
  }

  const ordered = choreograph(pieces, cols);
  return { name: src.name, cols, rows, zone, pieces: ordered };
}

function boundsOf(cells: readonly Cell[]): Rect {
  const cs = cells.map((c) => c[0]);
  const rs = cells.map((c) => c[1]);
  const x = Math.min(...cs);
  const y = Math.min(...rs);
  return { x, y, w: Math.max(...cs) - x + 1, h: Math.max(...rs) - y + 1 };
}

/**
 * Drop order rules:
 * 1. Physical: a piece falls straight down its columns, so anything that will sit
 *    lower in a shared column must land first — nothing ever falls through a block.
 * 2. Rhythm: among the pieces allowed to drop next, alternate across the board
 *    (left / right / centre) so the composition builds symmetrically instead of
 *    sweeping like a printer. Lower pieces are favoured, as in a real stack.
 */
function choreograph(pieces: PieceDef[], cols: number): PieceDef[] {
  const lowestInCol = (p: PieceDef, c: number) =>
    p.cells.reduce((m, [cc, r]) => (cc === c ? Math.max(m, r) : m), -1);

  // mustPrecede.get(a) = pieces that cannot land until a has landed.
  const blockers = new Map<PieceDef, Set<PieceDef>>(pieces.map((p) => [p, new Set()]));
  for (const p of pieces) {
    for (const q of pieces) {
      if (p === q) continue;
      // q blocks p's fall if q has a cell above p's lowest cell in a shared column.
      const sweptByP = q.cells.some(([c, r]) => {
        const low = lowestInCol(p, c);
        return low >= 0 && r < low;
      });
      if (sweptByP) blockers.get(q)!.add(p); // p must land before q
    }
  }

  const remaining = new Set(pieces);
  const result: PieceDef[] = [];
  let lastX = cols / 2;
  let side = -1;
  while (remaining.size) {
    let ready = [...remaining].filter((q) => [...blockers.get(q)!].every((p) => !remaining.has(p)));
    // Interlocking shapes can create a cycle; break it by dropping the lowest piece.
    if (!ready.length) ready = [[...remaining].sort((a, b) => b.maxRow - a.maxRow)[0]];

    side *= -1;
    const best = ready
      .map((p) => {
        const dx = p.pivotX - cols / 2;
        const sameSide = Math.sign(dx) === side ? 1 : 0;
        const score = sameSide * 6 + Math.abs(p.pivotX - lastX) * 0.25 + p.maxRow * 0.6;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)[0].p;

    remaining.delete(best);
    best.order = result.length;
    result.push(best);
    lastX = best.pivotX;
  }

  // Art-directed spin pattern: roughly two in five pieces rotate on the way down.
  const SPINS = [0, 1, 0, 0, 2, 0, 1, 0, 0, 1];
  result.forEach((p, i) => (p.spins = p.type === 'O' ? 0 : SPINS[i % SPINS.length]));
  return result;
}
