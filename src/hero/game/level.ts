/**
 * Level layouts in tile units. x grows rightwards, y is measured upwards from the top
 * of the ground (y = 0). A block at y = 4 occupies the space from 4 to 5 tiles up.
 *
 * The arrangement borrows World 1-1's grammar: a lone ? block, a brick row with
 * two ? blocks in it, a high ? block above the row that can only be reached by first
 * jumping onto the row, then a final ? block further on. Project order runs left to
 * right, so UP (next) always moves the character forward through the level.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ProjectBlock extends Box {
  /** Index into the projects array. */
  project: number;
  /** True if the block is out of reach from the ground and needs the brick row. */
  fromPlatform: boolean;
}

export interface Decor {
  kind: 'hillLarge' | 'hillSmall' | 'bush' | 'bushWide' | 'pipe' | 'coin';
  x: number;
  y?: number;
}

export interface Level {
  name: 'wide' | 'narrow';
  width: number;
  /** Scenery tiles drawn past the playable width (e.g. the closing pipe). */
  trailing: number;
  /** Tiles of world above the ground the stage must show. */
  height: number;
  home: number;
  blocks: ProjectBlock[];
  bricks: Box[];
  /** The brick row: its top is a walkable platform. */
  platform: Box;
  /** Where the character takes off to hop up onto the platform, and where it lands. */
  board: { from: number; to: number };
  decor: Decor[];
}

const box = (x: number, y: number, w = 1, h = 1): Box => ({ x, y, w, h });

function build(
  name: Level['name'],
  width: number,
  trailing: number,
  home: number,
  lone: number,
  rowStart: number,
  last: [number, number],
  boardFrom: number,
  decor: Decor[],
): Level {
  const r = rowStart;
  const blocks: ProjectBlock[] = [
    { ...box(lone, 4), project: 0, fromPlatform: false },
    { ...box(r + 1, 4), project: 1, fromPlatform: false },
    { ...box(r + 2, 8), project: 2, fromPlatform: true },
    { ...box(r + 3, 4), project: 3, fromPlatform: false },
    { ...box(last[0], last[1]), project: 4, fromPlatform: false },
  ];
  return {
    name,
    width,
    trailing,
    height: 9.6,
    home,
    blocks,
    bricks: [box(r, 4), box(r + 2, 4), box(r + 4, 4)],
    platform: box(r, 4, 5, 1),
    board: { from: boardFrom, to: r + 0.85 },
    decor,
  };
}

/**
 * Desktop & landscape: 15 playable tiles; the pipe just beyond marks the edge of the level.
 * Every ground-reachable block shares one jump height (4 tiles) and the gaps either side
 * of the brick row match (2 tiles), so the level reads as one deliberate rhythm. A coin
 * arc over the last block marks the end of the run.
 */
export const WIDE = build('wide', 15, 2, 1, 3, 6, [13, 4], 4.45, [
  { kind: 'hillLarge', x: -1.5 },
  { kind: 'bushWide', x: 4.4 },
  { kind: 'hillSmall', x: 10.2 },
  { kind: 'bush', x: 13.4 },
  { kind: 'pipe', x: 15 },
  { kind: 'coin', x: 12, y: 6.5 },
  { kind: 'coin', x: 13, y: 7 },
  { kind: 'coin', x: 14, y: 6.5 },
]);

/** Phones & portrait tablets: the same grammar compressed into 11 tiles. */
export const NARROW = build('narrow', 11, 0, 0.3, 0.5, 3.5, [9.75, 4], 1.95, [
  { kind: 'hillLarge', x: -2.5 },
  { kind: 'hillSmall', x: 7.8 },
  { kind: 'bush', x: 2.6 },
]);
