/**
 * The Wall of Fame as a scene inside the hero's world (desktop). The hero's ground
 * becomes the wall's foundation, the wall is drawn on the hero's own pixel grid, and
 * a hard-block plinth beside it gives the character somewhere to land.
 *
 * `build` and `fade` are driven by the scroll timeline; the plinth animates in time
 * once the character is on its way, so it is always there before he lands.
 */
import type { ArtRect, StageGeometry, StageScene } from '../hero/game/HeroGame';
import { getAtlas, TILE } from '../hero/game/sprites';
import { stripPlan, type WallPlan } from './layout';
import { WallPainter } from './painter';

export interface SceneLayout {
  plan: WallPlan;
  /** Art-pixel origin of the wall. */
  ox: number;
  oy: number;
  scale: number;
  /** Build progress at which the channel is framed (its closing course placed). */
  framedAt: number;
}

/** Clearance for the fixed header row above the wall, in CSS pixels. */
const HEADER = 84;
const PLINTH = 2; // tiles, square

export class WallScene implements StageScene {
  build = 0;
  fade = 0;
  /** Set while the character is travelling to, or standing on, the plinth. */
  active = false;

  private painter = new WallPainter();
  private ground = getAtlas().ground;
  private plinthT = 0;
  private last = 0;
  private groundTop = 0;
  private perchRect: ArtRect = { x: 0, y: 0, w: 0, h: 0 };

  constructor(private onLayout: (layout: SceneLayout) => void) {}

  layout(g: StageGeometry) {
    if (!g.artW) return;
    const top = Math.ceil(HEADER / g.scale);
    const rows = Math.max(10, Math.floor((g.groundTop - top) / TILE));
    // Leave sky on both sides, and room on the right for the plinth.
    const cols = Math.min(46, Math.floor(g.artW / TILE) - 7);
    const plan = stripPlan(cols, g.scale, rows);
    const group = (cols + 1 + PLINTH) * TILE;
    const ox = Math.round((g.artW - group) / 2);
    const oy = g.groundTop - plan.rows * TILE;
    this.groundTop = g.groundTop;
    this.perchRect = { x: ox + (cols + 1) * TILE, y: g.groundTop - PLINTH * TILE, w: PLINTH * TILE, h: PLINTH * TILE };
    this.painter.layout(plan, ox, oy);
    this.onLayout({
      plan,
      ox,
      oy,
      scale: g.scale,
      framedAt: this.painter.framedAt(plan.strip),
    });
  }

  levelFade() {
    return this.fade;
  }

  perch() {
    return this.perchRect;
  }

  draw(fg: CanvasRenderingContext2D, time: number) {
    const dt = Math.min(0.05, Math.max(0, time - this.last));
    this.last = time;
    this.plinthT = Math.max(0, Math.min(1, this.plinthT + (this.active ? dt : -dt) / 0.3));

    if (this.plinthT > 0) {
      // Hard blocks push up out of the ground, the same way the foundation does.
      const { x, y } = this.perchRect;
      const rise = Math.round((1 - (1 - (1 - this.plinthT) ** 3)) * PLINTH * TILE);
      fg.save();
      fg.beginPath();
      fg.rect(0, 0, fg.canvas.width, this.groundTop);
      fg.clip();
      for (let i = 0; i < PLINTH; i++)
        for (let j = 0; j < PLINTH; j++) fg.drawImage(this.ground, x + i * TILE, y + j * TILE + rise);
      fg.restore();
    }

    this.painter.draw(fg, this.build, this.groundTop);
  }
}
