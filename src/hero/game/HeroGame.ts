/**
 * The hero's game world. Owns layout, the fixed-step simulation and rendering; talks
 * to React only through callbacks (onHit, onStatus, onLayout).
 *
 * Two low-resolution canvases are drawn at art resolution and upscaled by CSS with
 * `image-rendering: pixelated`, so every element shares one crisp pixel grid:
 *   background – sky, distant ridge, clouds, hills, bushes  (sits behind the headline)
 *   foreground – ground, blocks, pipe, coins, character  (sits in front of it)
 *
 * Another part of the page can extend this world through a StageScene: it draws on
 * the same pixel grid, supplies a perch for the character, and can fade the level
 * away. The character never leaves this canvas, so it can never be duplicated.
 */
import gsap from 'gsap';
import { Character, type Solid } from './character';
import { Director, type Move } from './director';
import { NARROW, WIDE, type Level, type ProjectBlock } from './level';
import { getAtlas, TILE, type SpriteAtlas } from './sprites';

export const SPLIT_QUERY = '(min-width: 1024px) and (min-height: 600px)';

export interface BlockRect {
  project: number;
  x: number;
  y: number;
  size: number;
}

export interface GameLayout {
  level: Level['name'];
  scale: number;
  blocks: BlockRect[];
}

export type GameStatus = { moving: boolean; target: number | null };

/** The art-pixel grid both canvases share. */
export interface StageGeometry {
  artW: number;
  artH: number;
  /** Art-pixel y of the top of the ground. */
  groundTop: number;
  /** CSS pixels per art pixel. */
  scale: number;
}

/** A rectangle in art pixels (y down). */
export interface ArtRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A scene layered onto the hero's world (e.g. the Wall of Fame). */
export interface StageScene {
  layout(geometry: StageGeometry): void;
  /** How far the level (blocks, pipe, coins) has faded out, 0–1. */
  levelFade(): number;
  /** The solid the character stands on while the scene is active. */
  perch(): ArtRect;
  /** Drawn over the ground and level, beneath the character. */
  draw(fg: CanvasRenderingContext2D, time: number): void;
}

export type GameMode = 'level' | 'scene';

/** Running pace for scripted travel between environments. */
const RUN_SPEED = 9.5;

export interface HeroGameOptions {
  stage: HTMLElement;
  playArea: HTMLElement;
  /** Content the scenery must keep clear of (the headline): clouds never drift across it. */
  clearOf?: HTMLElement;
  background: HTMLCanvasElement;
  foreground: HTMLCanvasElement;
  reducedMotion: boolean;
  onHit: (project: number) => void;
  onStatus: (status: GameStatus) => void;
  onLayout: (layout: GameLayout) => void;
}

interface Cloud {
  x: number;
  y: number;
  sprite: 'cloud' | 'cloudWide' | 'cloudFar';
  /** Drifting clouds cross the stage; anchored ones (speed 0) sway in place beside the headline. */
  speed: number;
  sway: number;
  phase: number;
}

interface CoinPop {
  x: number;
  y: number;
  t: number;
}

interface Dust {
  x: number;
  y: number;
  vx: number;
  t: number;
}

const STEP = 1 / 120;

/** Horizon bands, from highest down to the ground line: each a step paler. */
const HORIZON = ['#4e8af2', '#528ff3', '#5794f3', '#5d99f2'];

export class HeroGame {
  private o: HeroGameOptions;
  private atlas: SpriteAtlas;
  private bg: CanvasRenderingContext2D;
  private fg: CanvasRenderingContext2D;
  private level!: Level;
  private solids: Solid[] = [];
  private hero!: Character;
  private director!: Director;

  private artW = 0;
  private artH = 0;
  private groundTop = 0;
  private mapLeft = 0;
  /** The headline's box in art pixels, padded: no cloud enters it. */
  private clear: { x0: number; y0: number; x1: number; y1: number } | null = null;

  private active = -1;
  private target: number | null = null;
  private pending: number | null = null;
  private bumps = new Map<number, number>();
  private coinPops: CoinPop[] = [];
  private dust: Dust[] = [];
  private clouds: Cloud[] = [];
  private time = 0;
  private accumulator = 0;
  private visible = true;

  private scene: StageScene | null = null;
  private sceneMode: GameMode = 'level';
  /** True while the character is travelling back into the level. */
  private returning = false;
  private scale = 2;

  private resizeObserver: ResizeObserver;
  private intersection: IntersectionObserver;
  private frame = 0;

  constructor(options: HeroGameOptions) {
    this.o = options;
    this.atlas = getAtlas();
    this.bg = options.background.getContext('2d')!;
    this.fg = options.foreground.getContext('2d')!;
    this.measure();
    this.resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.measure());
    });
    this.resizeObserver.observe(options.stage);
    // The headline can change size on its own (e.g. when its webfont arrives).
    if (options.clearOf) this.resizeObserver.observe(options.clearOf);
    this.intersection = new IntersectionObserver(([entry]) => (this.visible = entry.isIntersecting));
    this.intersection.observe(options.stage);
    gsap.ticker.add(this.tick);
  }

  /** Request a project. Safe to call at any time; rapid calls collapse to the latest. */
  goTo(project: number) {
    if (!this.level.blocks[project] || this.sceneMode === 'scene') return;
    if (this.director.busy) {
      this.pending = project;
      return;
    }
    if (project === this.active) return;
    this.start(project);
  }

  get mode() {
    return this.sceneMode;
  }

  get geometry(): StageGeometry {
    return { artW: this.artW, artH: this.artH, groundTop: this.groundTop, scale: this.scale };
  }

  /** Attaches (or detaches, with null) a scene drawn into this world. */
  setScene(scene: StageScene | null) {
    if (!scene && this.sceneMode === 'scene') this.leaveScene(false);
    this.scene = scene;
    scene?.layout(this.geometry);
  }

  /** Sends the character out of the level and onto the scene's perch. */
  enterScene() {
    if (!this.scene || this.sceneMode === 'scene') return;
    this.sceneMode = 'scene';
    this.returning = false;
    this.target = this.pending = null;
    this.o.onStatus({ moving: false, target: null });
    const perch = this.perchTiles();
    // The level is fading away: only the ground and the perch remain solid.
    this.setSolids([perch]);
    if (this.o.reducedMotion) {
      this.director.stand(perch.x + perch.w / 2, perch.y + perch.h);
      return;
    }
    const centre = perch.x + perch.w / 2;
    const side = this.hero.x < centre ? -1 : 1;
    const takeoff = centre + side * 6.5;
    const moves: Move[] = [];
    if (Math.abs(this.hero.x - takeoff) > 0.3) moves.push({ kind: 'walk', x: takeoff, speed: RUN_SPEED });
    moves.push({ kind: 'leap', x: centre, y: perch.y + perch.h });
    this.director.route(moves);
  }

  /** Brings the character back down into the level. */
  leaveScene(animate = !this.o.reducedMotion) {
    if (this.sceneMode === 'level') return;
    this.sceneMode = 'level';
    const home = this.active >= 0 ? this.level.blocks[this.active] : null;
    const homeX = home ? home.x + home.w / 2 : this.level.home;
    if (!animate) {
      this.restoreLevel();
      if (home) this.director.place(home);
      else this.director.stand(homeX, 0);
      return;
    }
    const perch = this.perchTiles();
    const side = homeX < perch.x ? -1 : 1;
    const landing = side < 0 ? perch.x - 3.5 : perch.x + perch.w + 3.5;
    this.returning = true;
    this.director.route([
      { kind: 'leap', x: landing, y: 0 },
      { kind: 'walk', x: homeX, speed: RUN_SPEED },
    ]);
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.resizeObserver.disconnect();
    this.intersection.disconnect();
    cancelAnimationFrame(this.frame);
  }

  /* -------------------------------------------------------------- control */

  private start(project: number) {
    const block = this.level.blocks[project];
    this.target = project;
    this.pending = null;
    if (this.o.reducedMotion) {
      this.director.place(block);
      this.hit(block, false);
      this.finish();
      return;
    }
    this.director.plan(block);
    this.o.onStatus({ moving: true, target: project });
  }

  private finish() {
    if (this.sceneMode === 'scene') return;
    if (this.returning) {
      this.returning = false;
      this.restoreLevel();
    }
    this.target = null;
    if (this.pending !== null && this.pending !== this.active) {
      this.start(this.pending);
      return;
    }
    this.pending = null;
    this.o.onStatus({ moving: false, target: null });
  }

  private hit(block: ProjectBlock, animate = true) {
    this.active = block.project;
    if (animate) {
      this.bumps.set(block.project, 0);
      this.coinPops.push({ x: block.x + 0.5, y: block.y + 1, t: 0 });
    }
    this.o.onHit(block.project);
  }

  /** The scene's perch in tile coordinates (x from the map origin, y up from the ground). */
  private perchTiles(): Solid {
    const p = this.scene!.perch();
    return {
      x: (p.x - this.mapLeft) / TILE,
      y: (this.groundTop - p.y - p.h) / TILE,
      w: p.w / TILE,
      h: p.h / TILE,
    };
  }

  /** Swaps the collision set in place (the Director holds the same array). */
  private setSolids(solids: Solid[]) {
    this.solids.length = 0;
    this.solids.push(...solids);
  }

  private levelSolids(level: Level): Solid[] {
    return [
      ...level.bricks,
      ...level.blocks.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h, project: b.project })),
      ...level.decor.filter((d) => d.kind === 'pipe').map((d) => ({ x: d.x, y: 0, w: 2, h: 2 })),
    ];
  }

  private restoreLevel() {
    this.setSolids(this.levelSolids(this.level));
  }

  /* --------------------------------------------------------------- layout */

  private measure() {
    const stage = this.o.stage.getBoundingClientRect();
    const play = this.o.playArea.getBoundingClientRect();
    if (!stage.width || !stage.height) return;

    const level = window.matchMedia(SPLIT_QUERY).matches ? WIDE : NARROW;
    const span = level.width + level.trailing;
    const fitW = play.width / (span * TILE);
    const fitH = play.height / ((level.height + 2) * TILE);
    // Whole-number scales only: every sprite pixel stays the same size on screen.
    const scale = Math.max(2, Math.min(5, Math.floor(Math.min(fitW, fitH))));
    this.scale = scale;

    this.artW = Math.ceil(stage.width / scale);
    this.artH = Math.ceil(stage.height / scale);
    this.groundTop = Math.round((play.bottom - stage.top) / scale) - TILE * 2;
    const playLeft = play.left - stage.left;
    // Wide: the level (and its closing pipe) hugs the panel side, leaving the
    // introduction copy clear of the high block. Narrow: centred.
    this.mapLeft =
      level.name === 'wide'
        ? Math.round((playLeft + play.width) / scale) - span * TILE
        : Math.round((playLeft + (play.width - span * TILE * scale) / 2) / scale);

    for (const canvas of [this.o.background, this.o.foreground]) {
      canvas.width = this.artW;
      canvas.height = this.artH;
      canvas.style.width = `${this.artW * scale}px`;
      canvas.style.height = `${this.artH * scale}px`;
    }

    if (level !== this.level) this.loadLevel(level);
    const text = this.o.clearOf?.getBoundingClientRect();
    this.clear = text
      ? {
          x0: Math.floor((text.left - stage.left) / scale) - 6,
          y0: Math.floor((text.top - stage.top) / scale) - 4,
          x1: Math.ceil((text.right - stage.left) / scale) + 6,
          y1: Math.ceil((text.bottom - stage.top) / scale) + 4,
        }
      : null;
    this.layoutClouds();
    this.scene?.layout(this.geometry);
    if (this.sceneMode === 'scene') {
      // Relayout while away from the level: stand straight on the new perch.
      const perch = this.perchTiles();
      this.setSolids([perch]);
      this.director.stand(perch.x + perch.w / 2, perch.y + perch.h);
    }
    this.o.onLayout({
      level: level.name,
      scale,
      blocks: level.blocks.map((b) => ({
        project: b.project,
        x: (this.mapLeft + b.x * TILE) * scale,
        y: (this.groundTop - (b.y + 1) * TILE) * scale,
        size: TILE * scale,
      })),
    });
  }

  private loadLevel(level: Level) {
    this.level = level;
    this.solids = this.levelSolids(level);
    this.returning = false;
    this.hero = new Character(level.home);
    this.director = new Director(this.hero, level, this.solids);
    if (this.target !== null) this.o.onStatus({ moving: false, target: null });
    this.target = this.pending = null;
    // If a project is already open, stand beneath it in the new layout.
    if (this.active >= 0) this.director.place(level.blocks[this.active]);
  }

  /**
   * Two kinds of cloud, placed so the headline always reads cleanly:
   *  - a drifting lane between the headline and the brick row, in two depths (small
   *    pale clouds move slower behind full-size ones), wrapping across the stage;
   *  - one or two anchored clouds in the open sky beside the headline that only sway.
   */
  private layoutClouds() {
    const { artW, groundTop } = this;
    const clear = this.clear;
    const clouds: Cloud[] = [];
    const CLOUD_H = 22;

    // Drifting lane: below the headline, above the brick row (5 tiles up).
    const laneTop = Math.max(10, (clear?.y1 ?? 0) + 4);
    const laneBottom = groundTop - TILE * 5 - CLOUD_H - 6;
    if (laneBottom - laneTop >= 6) {
      const span = laneBottom - laneTop;
      // Sparse: one near cloud per ~400 art px, kept to the top of the lane so they
      // pass over the blocks rather than behind them.
      const near = Math.max(1, Math.round(artW / 400));
      for (let i = 0; i < near; i++) {
        clouds.push({
          x: (i + 0.15) * (artW / near) + ((i * 41) % 29),
          y: Math.round(laneTop + span * [0.1, 0.45][i % 2]),
          sprite: i % 2 ? 'cloudWide' : 'cloud',
          speed: 3 + (i % 2) * 0.6,
          sway: 0,
          phase: 0,
        });
      }
      for (let i = 0; i <= near; i++) {
        clouds.push({
          x: (i + 0.65) * (artW / (near + 1)),
          y: Math.round(laneTop + span * [0.3, 0][i % 2]),
          sprite: 'cloudFar',
          speed: 1.3,
          sway: 0,
          phase: 0,
        });
      }
    }

    // Anchored: the open sky to the right of the headline, level with it.
    if (clear) {
      const x0 = clear.x1 + 10;
      const x1 = artW - 60;
      const y0 = Math.max(clear.y0, 30);
      const y1 = clear.y1 - CLOUD_H;
      if (x1 - x0 >= 60 && y1 > y0) {
        const count = x1 - x0 > 220 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          clouds.push({
            x: Math.round(x0 + (x1 - x0) * (count === 1 ? 0.5 : [0.12, 0.8][i])),
            y: Math.round(y0 + (y1 - y0) * [0.7, 0.1][i]),
            sprite: i ? 'cloud' : 'cloudWide',
            speed: 0,
            sway: 6,
            phase: i * 2.1,
          });
        }
      }
    }
    // Far clouds first, so nearer ones pass in front of them.
    this.clouds = clouds.sort((a, b) => Number(b.sprite === 'cloudFar') - Number(a.sprite === 'cloudFar'));
  }

  /* ----------------------------------------------------------------- loop */

  private tick = (_time: number, deltaMs: number) => {
    if (!this.visible || document.hidden) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.time += dt;
    this.accumulator += dt;
    while (this.accumulator >= STEP) {
      this.accumulator -= STEP;
      this.simulate(STEP);
    }
    this.render();
  };

  private simulate(dt: number) {
    const hero = this.hero;
    const wasBusy = this.director.busy;
    this.director.update();
    hero.checkSupport(this.solids);
    hero.step(dt, this.solids, {
      onHeadHit: (solid) => {
        if (solid.project === undefined) return;
        this.hit(this.level.blocks[solid.project]);
      },
      onLand: (speed) => {
        if (speed > 7) this.puff();
      },
    });
    if (wasBusy && !this.director.busy && this.hero.grounded) this.finish();

    for (const [project, t] of this.bumps) {
      if (t + dt > 0.22) this.bumps.delete(project);
      else this.bumps.set(project, t + dt);
    }
    this.coinPops = this.coinPops.filter((c) => (c.t += dt) < 0.62);
    this.dust = this.dust.filter((d) => {
      d.t += dt;
      d.x += d.vx * dt;
      return d.t < 0.32;
    });
    for (const c of this.clouds) {
      if (!c.speed) continue;
      c.x -= c.speed * dt;
      if (c.x < -60) c.x += this.artW + 120;
    }
  }

  private puff() {
    for (const dir of [-1, 1]) this.dust.push({ x: this.hero.x + dir * 0.3, y: this.hero.y, vx: dir * 2.4, t: 0 });
  }

  /* -------------------------------------------------------------- drawing */

  /** Tile coordinates → art pixels. y is the height of an object's underside. */
  private px(x: number) {
    return Math.round(this.mapLeft + x * TILE);
  }

  private py(y: number) {
    return Math.round(this.groundTop - y * TILE);
  }

  private render() {
    const { bg, fg, atlas, artW, artH, groundTop } = this;

    // Background, back to front: sky with a stepped, paler horizon (aerial perspective),
    // a distant ridge, clouds, then the level's own hills and bushes.
    bg.fillStyle = '#4b87f2';
    bg.fillRect(0, 0, artW, artH);
    HORIZON.forEach((colour, i) => {
      bg.fillStyle = colour;
      bg.fillRect(0, groundTop - (HORIZON.length - i) * 12, artW, 12);
    });
    const ridge = atlas.ridge;
    for (let x = (this.mapLeft % ridge.width) - ridge.width; x < artW; x += ridge.width) {
      bg.drawImage(ridge, x, groundTop - ridge.height);
    }
    for (const c of this.clouds) {
      const sway = c.sway ? Math.round(Math.sin(this.time * 0.35 + c.phase) * c.sway) : 0;
      bg.drawImage(atlas[c.sprite], Math.round(c.x) + sway, c.y);
    }
    for (const d of this.level.decor) {
      if (d.kind === 'pipe' || d.kind === 'coin') continue;
      const img = atlas[d.kind];
      bg.drawImage(img, this.px(d.x), groundTop - img.height);
    }

    // Foreground: the ground, then the level (faded while a scene takes over).
    fg.clearRect(0, 0, artW, artH);
    const startX = (((this.mapLeft % TILE) + TILE) % TILE) - TILE;
    for (let y = groundTop; y < artH; y += TILE) {
      for (let x = startX; x < artW; x += TILE) fg.drawImage(atlas.ground, x, y);
    }
    const fade = this.scene?.levelFade() ?? 0;
    if (fade < 1) {
      fg.globalAlpha = 1 - fade;
      this.renderLevel();
      fg.globalAlpha = 1;
    }
    this.scene?.draw(fg, this.time);

    const hero = this.hero;
    // Contact shadow: ties the character to whatever is beneath it and shrinks with height.
    const surface = this.surfaceBelow();
    const shadow = Math.max(4, 12 - Math.round((hero.y - surface) * 2.5));
    const sx = this.px(hero.x) - Math.round(shadow / 2);
    fg.fillStyle = 'rgba(40, 14, 0, 0.3)';
    fg.fillRect(sx, this.py(surface), shadow, 1);
    fg.fillRect(sx + 1, this.py(surface) - 1, shadow - 2, 1);

    const sprite = atlas.hero[hero.frame][hero.facing > 0 ? 'right' : 'left'];
    fg.drawImage(sprite, this.px(hero.x) - 8, this.py(hero.y) - sprite.height);

    fg.fillStyle = 'rgba(255,255,255,0.85)';
    for (const d of this.dust) {
      const size = d.t < 0.16 ? 2 : 1;
      fg.fillRect(this.px(d.x), this.py(d.y) - 2 - Math.round(d.t * 8), size, size);
    }
  }

  /** Height (tiles) of the highest surface beneath the character's feet. */
  private surfaceBelow() {
    const { x, y } = this.hero;
    let top = 0;
    for (const s of this.solids) {
      const t = s.y + s.h;
      if (x > s.x && x < s.x + s.w && t <= y + 1e-3 && t > top) top = t;
    }
    return top;
  }

  private renderLevel() {
    const { fg, atlas, groundTop } = this;
    for (const d of this.level.decor) {
      if (d.kind === 'pipe') fg.drawImage(atlas.pipe, this.px(d.x), groundTop - atlas.pipe.height);
    }
    for (const b of this.level.bricks) fg.drawImage(atlas.brick, this.px(b.x), this.py(b.y + 1));

    // ? blocks shimmer in a short loop with a rest, like the original's flashing.
    const shimmer = [0, 0, 0, 1, 2, 1][Math.floor(this.time / 0.14) % 6];
    for (const b of this.level.blocks) {
      const t = this.bumps.get(b.project);
      const lift = t === undefined ? 0 : Math.round(Math.sin((Math.PI * t) / 0.22) * 5);
      const sprite = b.project === this.active ? atlas.used : atlas.question[shimmer];
      fg.drawImage(sprite, this.px(b.x), this.py(b.y + 1) - lift);
    }

    const spin = Math.floor(this.time / 0.12) % 4;
    for (const d of this.level.decor) {
      if (d.kind !== 'coin') continue;
      fg.drawImage(atlas.coin[spin], this.px(d.x) + 4, this.py((d.y ?? 0) + 1));
    }
    for (const c of this.coinPops) {
      // Launched upward, decelerating under gravity, vanishing on the way back down.
      const rise = 15 * c.t - 0.5 * 44 * c.t * c.t;
      const frame = atlas.coin[Math.floor(c.t / 0.05) % 4];
      fg.drawImage(frame, this.px(c.x) - 4, this.py(c.y + rise) - 14);
    }
  }
}
