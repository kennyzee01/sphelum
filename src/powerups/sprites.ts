import { canvas, fromGrid, type Palette } from '../hero/game/sprites';

/**
 * The four power-ups: original 16 × 16 pixel art in the spirit of the classic items,
 * drawn the same way as the hero's sprites (character grids, or a shape rasterised
 * pixel by pixel). No Nintendo sprite data is copied.
 */

export type ItemId = 'mushroom' | 'flower' | 'star' | 'leaf';

const MUSHROOM: Palette = { k: '#2a1210', r: '#e84444', R: '#a8302c', w: '#f7f1e3', s: '#f3d3a8', S: '#c99b6a' };
const MUSHROOM_ROWS = [
  '.....kkkkkk.....',
  '...kkrrwwwrkk...',
  '..krrrwwwwwrrk..',
  '.krrrrwwwwwrrrk.',
  '.kwwrrrwwwrrrrk.',
  'kwwwwrrrrrrrwwrk',
  'kwwwwrrrrrrwwwwk',
  'kwwwrrrrrrrwwwwk',
  'krrrrrrrrrrrwwrk',
  'kRRrrrrrrrrrrRRk',
  '.kkRssssssssRkk.',
  '..kssskssksssk..',
  '..kssskssksssk..',
  '..kssssssssssk..',
  '...kSSssssSSk...',
  '....kkkkkkkk....',
];

const FLOWER: Palette = { k: '#2a1408', r: '#e84444', o: '#f07a2a', y: '#f4d84b', w: '#fff6d8', g: '#57c25b', G: '#2f8a3d' };
const FLOWER_ROWS = [
  '.....kkkkkk.....',
  '...kkrrrrrrkk...',
  '..krroooooorrk..',
  '.kroyyyyyyyyork.',
  '.kroywwwwwwyork.',
  '.kroyyyyyyyyork.',
  '..krroooooorrk..',
  '...kkrrrrrrkk...',
  '......kgGk......',
  '.kk...kgGk...kk.',
  'kggk..kgGk..kggk',
  'kgggk.kgGk.kgggk',
  '.kgggkkgGkkgggk.',
  '..kgggggGggggk..',
  '...kkkkgGkkkk...',
  '......kkkk......',
];

const STAR: Palette = { k: '#3a2606', y: '#f4d84b', Y: '#fff1a8', o: '#c9921c' };
const STAR_ROWS = [
  '.......kk.......',
  '......kyyk......',
  '......kYyk......',
  '.....kYyyyk.....',
  'kkkkkYyyyyykkkkk',
  'kYyyyyyyyyyyyyyk',
  '.kyyyykyykyyyyk.',
  '..kyyykyykyyyk..',
  '...kyyyyyyyyk...',
  '...kyyyyyyyyk...',
  '..kyyyyyyyyyyk..',
  '..kyyyyooyyyyk..',
  '.kyyyookkooyyyk.',
  '.kyyokk..kkoyyk.',
  'kyokk......kkoyk',
  'kkk..........kkk',
];

/** The leaf: a shape around a diagonal midrib, lit on its upper side, with a short stem. */
function leaf() {
  const c = canvas(16, 16);
  const ctx = c.getContext('2d')!;
  const [ax, ay, bx, by] = [3, 13.5, 13.5, 2];
  const len = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
  const at = (x: number, y: number) => {
    const px = x + 0.5 - ax;
    const py = y + 0.5 - ay;
    return { t: (px * ux + py * uy) / len, d: px * -uy + py * ux };
  };
  const inside = (x: number, y: number) => {
    const { t, d } = at(x, y);
    return t >= 0 && t <= 1 && Math.abs(d) <= 4.4 * Math.sin(Math.PI * t) ** 0.75;
  };
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const { t, d } = at(x, y);
      if (inside(x, y)) {
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        ctx.fillStyle = edge ? '#123d1a' : Math.abs(d) < 0.55 ? '#1f6b2b' : d < -2.2 && t > 0.3 ? '#a6e489' : d < 0 ? '#57c25b' : '#3a9c44';
        ctx.fillRect(x, y, 1, 1);
      } else if (t < 0 && t > -0.2 && Math.abs(d) < 0.6) {
        ctx.fillStyle = '#123d1a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

let items: Record<ItemId, string> | null = null;

/** Each item as a data URL, drawn once. */
export function getItems() {
  if (items) return items;
  items = {
    mushroom: fromGrid(MUSHROOM_ROWS, MUSHROOM).toDataURL(),
    flower: fromGrid(FLOWER_ROWS, FLOWER).toDataURL(),
    star: fromGrid(STAR_ROWS, STAR).toDataURL(),
    leaf: leaf().toDataURL(),
  };
  return items;
}
