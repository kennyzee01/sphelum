import { getAtlas, type HeroFrame } from '../hero/game/sprites';

/** Transparent rows under a frame's feet, so it can be placed by the soles of its shoes. */
export function footPadding(sprite: HTMLCanvasElement) {
  const { data, width, height } = sprite.getContext('2d')!.getImageData(0, 0, sprite.width, sprite.height);
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] > 0) return height - 1 - y;
  }
  return 0;
}

/**
 * The character drawn into one small canvas, sized for the largest frame. Every frame is
 * drawn standing on the canvas's bottom edge, so placing the canvas places his feet.
 * Redraws only when the frame or facing changes.
 */
export class Runner {
  readonly w: number;
  readonly h: number;
  frame: HeroFrame | null = null;
  facing: 'left' | 'right' = 'right';
  private readonly ctx: CanvasRenderingContext2D;
  private readonly pads = new Map<HTMLCanvasElement, number>();

  constructor(readonly canvas: HTMLCanvasElement) {
    const frames = Object.values(getAtlas().hero).map((f) => f.right);
    this.w = canvas.width = Math.max(...frames.map((f) => f.width));
    this.h = canvas.height = Math.max(...frames.map((f) => f.height));
    this.ctx = canvas.getContext('2d')!;
  }

  draw(frame: HeroFrame, facing = this.facing) {
    if (frame === this.frame && facing === this.facing) return;
    this.frame = frame;
    this.facing = facing;
    const sprite = getAtlas().hero[frame][facing];
    if (!this.pads.has(sprite)) this.pads.set(sprite, footPadding(sprite));
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.ctx.drawImage(sprite, Math.round((this.w - sprite.width) / 2), this.h - sprite.height + this.pads.get(sprite)!);
  }

  /** Displays him at a pixel scale (whole numbers keep him crisp; the leap passes between them). */
  setScale(scale: number) {
    this.canvas.style.width = `${this.w * scale}px`;
    this.canvas.style.height = `${this.h * scale}px`;
  }
}

/** The level's sprites as CSS custom properties, for tiles and props laid out in the DOM. */
export function applySprites(el: HTMLElement) {
  const atlas = getAtlas();
  const url = (c: HTMLCanvasElement) => `url(${c.toDataURL()})`;
  el.style.setProperty('--sprite-ground', url(atlas.ground));
  el.style.setProperty('--sprite-brick', url(atlas.brick));
  el.style.setProperty('--sprite-question', url(atlas.question[1]));
  el.style.setProperty('--sprite-used', url(atlas.used));
  el.style.setProperty('--sprite-pipe', url(atlas.pipe));
  el.style.setProperty('--sprite-coin', url(atlas.coin[0]));
  el.style.setProperty('--sprite-ridge', url(atlas.ridge));
}
