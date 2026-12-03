/**
 * Original pixel art for the hero, authored as character grids and rasterised once
 * into small canvases. Everything is drawn at "art resolution" (1 unit = 1 pixel of
 * the 16px tile grid) and scaled up by the stage with nearest-neighbour sampling.
 *
 * The character and props are original drawings in the spirit of 8-bit platformers;
 * no Nintendo sprite data is copied.
 */

export const TILE = 16;

export type Palette = Record<string, string>;

const HERO: Palette = {
  r: '#e0403c', // cap & shirt
  R: '#a52a2a', // red shade
  s: '#f7c29a', // skin
  S: '#d9946a', // skin shade
  h: '#5a2e14', // hair
  k: '#21140e', // eye, moustache
  b: '#3985ed', // overalls
  B: '#2153b4', // overall shade
  y: '#f4d84b', // buttons
  o: '#6b3a1e', // shoes
  O: '#43220f', // shoe shade
};

// 16 × 20, facing right. Rows 0–12 are shared by every pose.
const HEAD = [
  '................',
  '.....rrrrrr.....',
  '...rrrrrrrrrr...',
  '..rrrrrrrrrrrr..',
  '..RRRRrrrrrrrrrr',
  '..hhhssssksss...',
  '.hshhssssksssss.',
  '.hshhsssssssskss',
  '.hhssssskkkkkk..',
  '...ssssssssss...',
  '....rrbrrrbr....',
  '...rrrbbrbbrrr..',
  '..rrrrbybbybrrr.',
];

const IDLE_BODY = [
  '..ssrbbbbbbbbss.',
  '..sssbbbbbbbbss.',
  '...bbbbbbbbbbb..',
  '...bbbbb.bbbbb..',
  '...BBBB...BBBB..',
  '..oooo.....oooo.',
  '.ooOOo.....oOOoo',
];

const WALK_A = [
  '..ssrbbbbbbbbss.',
  '..sssbbbbbbbbs..',
  '...bbbbbbbbbbb..',
  '..bbbbb..bbbbb..',
  '.bbBB.....BBbb..',
  'oooo.......ooo..',
  'oOO........oOOo.',
];

const WALK_B = [
  '...srbbbbbbbbs..',
  '...ssbbbbbbbss..',
  '....bbbbbbbbb...',
  '....bbbbbbbb....',
  '.....BBBBBB.....',
  '....ooooooo.....',
  '....oOOOOOoo....',
];

const JUMP_UPPER = [
  '..........sss...',
  '.....rrrrrrsss..',
  '...rrrrrrrrrrr..',
  '..rrrrrrrrrrrr..',
  '..RRRRrrrrrrrrrr',
  '..hhhssssksss...',
  '.hshhssssksssss.',
  '.hshhsssssssskss',
  '.hhssssskkkkkk..',
  '...ssssssssssr..',
  '....rrbrrrbrrr..',
  '...rrrbbrbbrr...',
  '..rrrrbybbybr...',
];

const JUMP_BODY = [
  '.ssrbbbbbbbbb...',
  '.ssbbbbbbbbbb...',
  '..bbbbbbbbbbb...',
  '..bbbbb..bbbbb..',
  '.BBBB.....bbbb..',
  'oooo.......oooo.',
  'oOO.........oOOo',
];

function blink(rows: string[]) {
  return rows.map((row) => row.replace(/k(?=s{3})/, 's'));
}

export type HeroFrame = 'idle' | 'blink' | 'walkA' | 'walkB' | 'jump';

const HERO_FRAMES: Record<HeroFrame, string[]> = {
  idle: [...HEAD, ...IDLE_BODY],
  blink: [...blink(HEAD.slice(0, 8)), ...HEAD.slice(8), ...IDLE_BODY],
  walkA: [...HEAD, ...WALK_A],
  walkB: [...HEAD, ...WALK_B],
  jump: [...JUMP_UPPER, ...JUMP_BODY],
};

/* ------------------------------------------------------------- rasterising */

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function fromGrid(rows: string[], palette: Palette, mirror = false) {
  const c = canvas(rows[0].length, rows.length);
  const ctx = c.getContext('2d')!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const colour = palette[ch];
      if (!colour) return;
      ctx.fillStyle = colour;
      ctx.fillRect(mirror ? row.length - 1 - x : x, y, 1, 1);
    }),
  );
  return c;
}

/* ---------------------------------------------------------------- blocks */

const QUESTION_MARK = [
  '.qqqq.',
  'qq..qq',
  'qq..qq',
  '...qq.',
  '..qq..',
  '..qq..',
  '......',
  '..qq..',
  '..qq..',
];

function block(fill: string, light: string, dark: string, mark?: string) {
  const c = canvas(TILE, TILE);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, TILE, 1);
  ctx.fillRect(0, 0, 1, TILE);
  ctx.fillStyle = dark;
  ctx.fillRect(0, TILE - 1, TILE, 1);
  ctx.fillRect(TILE - 1, 0, 1, TILE);
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) ctx.fillRect(x, y, 1, 1);
  if (mark) {
    QUESTION_MARK.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch !== 'q') return;
        ctx.fillStyle = dark;
        ctx.fillRect(5 + x, 4 + y, 1, 1); // drop shadow
      }),
    );
    QUESTION_MARK.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch !== 'q') return;
        ctx.fillStyle = mark;
        ctx.fillRect(4 + x, 3 + y, 1, 1);
      }),
    );
  }
  return c;
}

function brick() {
  const c = canvas(TILE, TILE);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c4502a';
  ctx.fillRect(0, 0, TILE, TILE);
  for (let row = 0; row < 4; row++) {
    const y = row * 4;
    ctx.fillStyle = '#e8875a';
    ctx.fillRect(0, y, TILE, 1);
    ctx.fillStyle = '#3b1405';
    ctx.fillRect(0, y + 3, TILE, 1);
    const offset = row % 2 ? 3 : 7;
    ctx.fillRect(offset, y, 1, 3);
    ctx.fillRect(offset + 8, y, 1, 3);
  }
  return c;
}

function ground() {
  const c = canvas(TILE, TILE);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#c4502a';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#f2a57c';
  ctx.fillRect(0, 0, TILE - 1, 1);
  ctx.fillRect(0, 0, 1, TILE - 1);
  ctx.fillRect(9, 1, 1, 6);
  ctx.fillStyle = '#4a1606';
  ctx.fillRect(0, TILE - 1, TILE, 1);
  ctx.fillRect(TILE - 1, 0, 1, TILE);
  // Cracks: the hand-cut stone look of a classic ground tile.
  for (const [x, y, w, h] of [
    [8, 1, 1, 7], [1, 8, 7, 1], [9, 8, 1, 1], [10, 9, 4, 1], [14, 10, 1, 4], [4, 9, 1, 5], [5, 14, 4, 1],
  ]) ctx.fillRect(x, y, w, h);
  return c;
}

function coin(width: number) {
  const c = canvas(8, 14);
  const ctx = c.getContext('2d')!;
  const x0 = Math.round((8 - width) / 2);
  ctx.fillStyle = '#8a5200';
  ctx.fillRect(x0, 1, width, 12);
  ctx.fillRect(x0 + 1, 0, Math.max(0, width - 2), 14);
  if (width > 2) {
    ctx.fillStyle = '#f4d84b';
    ctx.fillRect(x0 + 1, 1, width - 2, 12);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x0 + 1, 2, 1, 9);
    if (width > 4) {
      ctx.fillStyle = '#c98a10';
      ctx.fillRect(x0 + width / 2 - 0.5, 4, 1, 6);
    }
  }
  return c;
}

/* ------------------------------------------------------ procedural scenery */

/** Rasterises a union of circles with a shaded underside and optional outline. */
function blob(
  w: number,
  h: number,
  circles: [number, number, number][],
  fill: string,
  shade: string,
  outline?: string,
) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d')!;
  const inside = (x: number, y: number) =>
    circles.some(([cx, cy, r]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) && y < h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1);
      if (edge && outline) ctx.fillStyle = outline;
      else ctx.fillStyle = !inside(x, y + 3) || y > h - 4 ? shade : fill;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

function hill(w: number, h: number) {
  const c = blob(w, h, [[w / 2, h * 1.05, w * 0.5]], '#3fa34d', '#2f8a3d', '#124a1c');
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1f6b2b';
  // A few dark "windows", as on the classic rolling hills.
  const spots = [[w * 0.42, h * 0.45], [w * 0.6, h * 0.62], [w * 0.32, h * 0.7]];
  for (const [x, y] of spots) {
    if (y < 6) continue;
    ctx.fillRect(Math.round(x), Math.round(y), 2, 4);
    ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 4, 2);
  }
  return c;
}

/** Rolling distant hills in hazy blue: depth without competing with the level. */
function ridge() {
  const w = 192;
  // Humps past either edge repeat those at the other, so the tile wraps seamlessly.
  const humps: [number, number, number][] = [
    [-14, 40, 30],
    [20, 34, 34],
    [78, 42, 30],
    [128, 30, 40],
    [178, 40, 30],
    [212, 34, 34],
  ];
  return blob(w, 30, humps, '#64a6de', '#5c9ed8');
}

function pipe(height: number) {
  const w = TILE * 2;
  const c = canvas(w, height);
  const ctx = c.getContext('2d')!;
  const lip = 14;
  const body = (x: number, width: number, y: number, h: number) => {
    ctx.fillStyle = '#0b2e12';
    ctx.fillRect(x, y, width, h);
    ctx.fillStyle = '#43b047';
    ctx.fillRect(x + 1, y + 1, width - 2, h - 2);
    ctx.fillStyle = '#a6e489';
    ctx.fillRect(x + 4, y + 1, 2, h - 2);
    ctx.fillRect(x + 8, y + 1, 1, h - 2);
    ctx.fillStyle = '#1c6b2a';
    ctx.fillRect(x + width - 7, y + 1, 2, h - 2);
    ctx.fillRect(x + width - 4, y + 1, 3, h - 2);
  };
  body(2, w - 4, lip - 1, height - lip + 1);
  body(0, w, 0, lip);
  return c;
}

/* ----------------------------------------------------------------- atlas */

export interface SpriteAtlas {
  hero: Record<HeroFrame, { right: HTMLCanvasElement; left: HTMLCanvasElement }>;
  /** ? block shimmer frames. */
  question: HTMLCanvasElement[];
  used: HTMLCanvasElement;
  brick: HTMLCanvasElement;
  ground: HTMLCanvasElement;
  coin: HTMLCanvasElement[];
  cloud: HTMLCanvasElement;
  cloudWide: HTMLCanvasElement;
  /** A small, pale cloud for the slower, more distant layer. */
  cloudFar: HTMLCanvasElement;
  /** A hazy ridge drawn far behind the level, tiled horizontally. */
  ridge: HTMLCanvasElement;
  bush: HTMLCanvasElement;
  bushWide: HTMLCanvasElement;
  hillLarge: HTMLCanvasElement;
  hillSmall: HTMLCanvasElement;
  pipe: HTMLCanvasElement;
}

let atlas: SpriteAtlas | null = null;

export function getAtlas(): SpriteAtlas {
  if (atlas) return atlas;
  const hero = {} as SpriteAtlas['hero'];
  for (const [name, rows] of Object.entries(HERO_FRAMES) as [HeroFrame, string[]][]) {
    hero[name] = { right: fromGrid(rows, HERO), left: fromGrid(rows, HERO, true) };
  }
  const cloudCircles: [number, number, number][] = [[10, 14, 7], [18, 10, 9], [27, 14, 7]];
  const cloudWideCircles: [number, number, number][] = [[10, 15, 7], [19, 10, 9], [29, 9, 9], [38, 15, 7]];
  atlas = {
    hero,
    question: ['#b85c1c', '#d9782a', '#f0a444'].map((q) => block('#f6b93b', '#ffe29a', '#6b2f0b', q)),
    used: block('#9a5b2e', '#c27d45', '#3a1a08'),
    brick: brick(),
    ground: ground(),
    coin: [8, 6, 2, 6].map(coin),
    cloud: blob(36, 22, cloudCircles, '#ffffff', '#cfe0ff'),
    cloudWide: blob(48, 22, cloudWideCircles, '#ffffff', '#cfe0ff'),
    cloudFar: blob(24, 14, [[7, 9, 5], [12, 6, 6], [18, 9, 5]], '#dce9ff', '#c4d8fb'),
    ridge: ridge(),
    bush: blob(36, 16, cloudCircles.map(([x, y, r]) => [x, y - 2, r]), '#57c25b', '#3a9c44', '#145a1f'),
    bushWide: blob(48, 16, cloudWideCircles.map(([x, y, r]) => [x, y - 2, r]), '#57c25b', '#3a9c44', '#145a1f'),
    hillLarge: hill(80, 38),
    hillSmall: hill(48, 20),
    pipe: pipe(TILE * 2),
  };
  return atlas;
}
