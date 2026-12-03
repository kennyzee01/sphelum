/**
 * Tetromino model: the seven canonical shapes, their palette, and shape recognition.
 * Layouts are authored as ASCII, so we infer each piece's type from its cells.
 */

export type PieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';
export type Cell = readonly [col: number, row: number];

const BASE_SHAPES: Record<PieceType, Cell[]> = {
  I: [[0, 0], [1, 0], [2, 0], [3, 0]],
  O: [[0, 0], [1, 0], [0, 1], [1, 1]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]],
};

/**
 * Base top-face colours. Saturated enough to read as the classic guideline palette,
 * pulled slightly away from pure primaries so they sit well on near-black glass.
 */
export const PIECE_COLORS: Record<PieceType, string> = {
  I: '#35c4e6', // cyan
  O: '#f3c73a', // yellow
  T: '#b25ee0', // purple
  S: '#5fc74f', // green
  Z: '#e8434e', // red
  J: '#3277e3', // blue
  L: '#f08a2c', // orange
};

const signature = (cells: readonly Cell[]): string => {
  const minC = Math.min(...cells.map((c) => c[0]));
  const minR = Math.min(...cells.map((c) => c[1]));
  return cells
    .map(([c, r]) => `${c - minC},${r - minR}`)
    .sort()
    .join('|');
};

const rotate = (cells: readonly Cell[]): Cell[] => cells.map(([c, r]) => [-r, c] as const);

const SIGNATURES = new Map<string, PieceType>();
for (const type of Object.keys(BASE_SHAPES) as PieceType[]) {
  let cells: readonly Cell[] = BASE_SHAPES[type];
  for (let i = 0; i < 4; i++) {
    SIGNATURES.set(signature(cells), type);
    cells = rotate(cells);
  }
}

/** Returns the tetromino type for four cells, or null if they don't form one. */
export function recognise(cells: readonly Cell[]): PieceType | null {
  if (cells.length !== 4) return null;
  return SIGNATURES.get(signature(cells)) ?? null;
}
