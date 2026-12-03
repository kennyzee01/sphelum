/**
 * Owns the Tetris stage: layout fitting, the drop scheduler, piece physics and the
 * exit line-clear. Runs outside React; everything animates on GSAP's ticker and is
 * rendered to two canvases (a static board layer and a live piece layer).
 */
import gsap from 'gsap';
import type { Composition, Rect } from './composition';
import { compositionFor } from './layouts';
import { drawBoard, drawPieces, drawSolids, type Geometry, type PieceState, type Pulse, type Spark } from './renderer';

export interface StageLayout {
  composition: string;
  cell: number;
  /** Typography zone in viewport px. */
  zone: Rect;
}

export interface EngineOptions {
  boardCanvas: HTMLCanvasElement;
  pieceCanvas: HTMLCanvasElement;
  /** Settled pieces: repainted only when a piece comes to rest. */
  settledCanvas: HTMLCanvasElement;
  reducedMotion: boolean;
  /** Real loading readiness, 0 → 1. Gates how much of the composition may build. */
  getProgress: () => number;
  /** Px at the bottom of the stage occupied by the loading interface (from its top edge down). */
  bottomInset: () => number;
  onLayout: (layout: StageLayout) => void;
  onLand: (landed: number, total: number) => void;
}

/** Screen heights per second²: one full-height fall takes ~0.8s. */
const GRAVITY = 3.1;
/** Portion of the fall speed a piece already has when it enters (it is "dropped", not released). */
const ENTRY_VELOCITY = 0.22;
const fallEase = (p: number) => ENTRY_VELOCITY * p + (1 - ENTRY_VELOCITY) * p * p;
/** Fraction of the composition that may build before loading has made any progress. */
const FREE_BUILD = 0.35;

export class TetrisEngine {
  private o: EngineOptions;
  private boardCtx: CanvasRenderingContext2D;
  private pieceCtx: CanvasRenderingContext2D;
  private comp!: Composition;
  private g!: Geometry;
  private pieces: PieceState[] = [];
  private pulses: Pulse[] = [];
  private sparks: Spark[] = [];
  private timelines = new Set<gsap.core.Animation>();
  private next = 0;
  private nextAt = Infinity;
  private landed = 0;
  private dirty = true;
  private hurry = false;
  private unlocked = false;
  private resizeObserver: ResizeObserver;
  private resizeFrame = 0;
  private lastTime = 0;
  /** Settled pieces, pre-rendered once so frames only paint what moves. */
  private bakedCanvas: HTMLCanvasElement;
  private bakedCtx: CanvasRenderingContext2D;
  private baked = new Set<PieceState>();
  private bakeDirty = false;
  private clearing = false;
  /** Pieces and dust never paint below this y: the readout's band belongs to it alone. */
  private floor = Infinity;

  constructor(options: EngineOptions) {
    this.o = options;
    this.boardCtx = options.boardCanvas.getContext('2d')!;
    this.pieceCtx = options.pieceCanvas.getContext('2d')!;
    this.bakedCanvas = options.settledCanvas;
    this.bakedCtx = options.settledCanvas.getContext('2d')!;
    this.measure();
    this.resizeObserver = new ResizeObserver(() => this.relayout());
    this.resizeObserver.observe(options.pieceCanvas.parentElement!);
    gsap.ticker.add(this.tick);
  }

  /** Begins dropping pieces after `delay` seconds. */
  start(delay: number) {
    this.nextAt = performance.now() / 1000 + delay;
  }

  get total() {
    return this.pieces.length;
  }

  get complete() {
    return this.landed === this.pieces.length;
  }

  /** Loading has settled (even if something failed): let the composition finish. */
  unlock() {
    this.unlocked = true;
  }

  /** Slams every remaining piece down (Tetris "hard drop"); used when time runs out. */
  hardDrop() {
    this.hurry = true;
    this.nextAt = Math.min(this.nextAt, performance.now() / 1000);
  }

  /** Line-clear exit: rows flash and collapse from the bottom up, centre outward. */
  clear(): Promise<void> {
    return new Promise((resolve) => {
      // Cells now animate individually: stop using the baked layer.
      this.clearing = true;
      this.baked.clear();
      this.bakeDirty = true;
      const tl = gsap.timeline({ onComplete: resolve });
      this.track(tl);
      if (this.o.reducedMotion) {
        tl.to(this.pieces, { alpha: 0, duration: 0.3, ease: 'power1.out', onUpdate: this.markDirty });
        return;
      }
      const { rows, cols } = this.comp;
      for (const p of this.pieces) {
        p.def.cells.forEach(([c, r], i) => {
          const at = (rows - 1 - r) * 0.05 + Math.abs(c + 0.5 - cols / 2) * 0.012;
          const fx = p.cells[i];
          tl.to(fx, { flash: 1, duration: 0.07, ease: 'power1.out', onUpdate: this.markDirty }, at);
          tl.to(fx, { flash: 0, scale: 0, duration: 0.32, ease: 'power3.in', onUpdate: this.markDirty }, at + 0.07);
          if ((c + r) % 3 === 0) tl.call(() => this.burst(c + 0.5, r + 0.5, 2), undefined, at + 0.12);
        });
      }
    });
  }

  /** Re-fits the stage on the next frame (e.g. the readout changed height). */
  relayout() {
    cancelAnimationFrame(this.resizeFrame);
    this.resizeFrame = requestAnimationFrame(() => this.measure());
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.resizeObserver.disconnect();
    cancelAnimationFrame(this.resizeFrame);
    this.timelines.forEach((t) => t.kill());
    this.timelines.clear();
  }

  /* ------------------------------------------------------------- internals */

  private markDirty = () => {
    this.dirty = true;
  };

  private track(anim: gsap.core.Animation) {
    this.timelines.add(anim);
    // Wrap (not replace) any completion callback registered at construction time.
    const original = anim.eventCallback('onComplete');
    anim.eventCallback('onComplete', () => {
      this.timelines.delete(anim);
      original?.call(anim);
    });
  }

  private measure() {
    const parent = this.o.pieceCanvas.parentElement!;
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    if (!width || !height) return;

    const padX = Math.max(16, width * 0.055);
    const padTop = Math.max(20, height * 0.075);
    const reserved = Math.max(0, Math.min(height * 0.4, this.o.bottomInset()));
    const padBottom = reserved + Math.max(16, height * 0.035);
    this.floor = height - reserved;
    const availW = width - padX * 2;
    const availH = height - padTop - padBottom;
    const comp = compositionFor(availW / availH);
    const cell = Math.max(12, Math.floor(Math.min(availW / comp.cols, availH / comp.rows, 104)));
    const ox = Math.round(padX + (availW - comp.cols * cell) / 2);
    const oy = Math.round(padTop + (availH - comp.rows * cell) / 2);

    this.g = {
      width,
      height,
      cell,
      ox,
      oy,
      vpx: ox + (comp.cols * cell) / 2,
      vpy: oy + (comp.rows * cell) / 2,
      camZ: cell * 11,
      depth: cell * 0.4,
    };

    // Large screens rarely need >1.5x; small dense screens get up to 2x.
    const dpr = Math.min(window.devicePixelRatio || 1, width * height > 2_500_000 ? 1.5 : 2);
    for (const [canvas, ctx] of [
      [this.o.boardCanvas, this.boardCtx],
      [this.o.pieceCanvas, this.pieceCtx],
      [this.bakedCanvas, this.bakedCtx],
    ] as const) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (comp !== this.comp) this.recompose(comp);
    drawBoard(this.boardCtx, this.g, comp);
    this.o.onLayout({
      composition: comp.name,
      cell,
      zone: { x: ox + comp.zone.x * cell, y: oy + comp.zone.y * cell, w: comp.zone.w * cell, h: comp.zone.h * cell },
    });
    this.dirty = true;
    this.bakeDirty = true; // resizing wiped the baked layer
  }

  /** Swaps compositions (e.g. on rotation) while preserving how far the build has got. */
  private recompose(comp: Composition) {
    this.timelines.forEach((t) => t.kill());
    this.timelines.clear();
    this.pulses.length = 0;
    this.sparks.length = 0;
    const carried = this.landed;
    this.comp = comp;
    this.pieces = comp.pieces.map((def, i) => {
      const done = i < carried;
      return {
        def,
        status: done ? 'landed' : 'waiting',
        y: 0,
        z: 0,
        rot: 0,
        sx: 1,
        sy: 1,
        alpha: done ? 1 : 0,
        fall: 0,
        cells: def.cells.map(() => ({ flash: 0, scale: 1 })),
      };
    });
    this.landed = Math.min(carried, this.pieces.length);
    this.next = this.landed;
    this.baked = new Set(this.pieces.slice(0, this.landed));
  }

  private tick = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, this.lastTime ? now - this.lastTime : 0);
    this.lastTime = now;

    // Scheduler: the composition may only outrun loading by FREE_BUILD.
    const allowed = Math.ceil(this.pieces.length * (FREE_BUILD + (1 - FREE_BUILD) * this.o.getProgress()));
    if (this.next < this.pieces.length && (this.hurry || this.unlocked || this.next < allowed) && now >= this.nextAt) {
      const i = this.next++;
      this.drop(this.pieces[i]);
      // Phrasing: steady pulses with a breath every fourth piece.
      this.nextAt = now + (this.hurry ? 0.035 : 0.085 + (i % 4 === 3 ? 0.07 : 0));
    }

    if (this.pulses.length || this.sparks.length) {
      this.dirty = true;
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        if ((this.pulses[i].age += dt) >= this.pulses[i].life) this.pulses.splice(i, 1);
      }
      const drag = Math.pow(0.04, dt);
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.age += dt;
        if (s.age >= s.life) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.vx *= drag;
        s.vy = s.vy * drag + this.g.cell * 2.2 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
    }

    if (this.dirty) {
      this.dirty = false;
      if (this.bakeDirty) {
        this.bakeDirty = false;
        this.bakedCtx.clearRect(0, 0, this.g.width, this.g.height);
        this.clipped(this.bakedCtx, () => drawSolids(this.bakedCtx, this.g, [...this.baked]));
      }
      // Clear outside the clip so nothing lingers beneath the floor.
      this.pieceCtx.clearRect(0, 0, this.g.width, this.g.height);
      this.clipped(this.pieceCtx, () => drawPieces(this.pieceCtx, this.g, this.pieces, this.pulses, this.sparks, this.baked));
    }
  };

  private clipped(ctx: CanvasRenderingContext2D, draw: () => void) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.g.width, this.floor);
    ctx.clip();
    draw();
    ctx.restore();
  }

  private drop(p: PieceState) {
    p.status = 'falling';
    const g = this.g;
    const def = p.def;

    if (this.o.reducedMotion) {
      const tw = gsap.to(p, {
        alpha: 1,
        duration: 0.35,
        ease: 'power1.out',
        onUpdate: this.markDirty,
        onComplete: () => this.land(p, false),
      });
      this.track(tw);
      return;
    }

    // Enter from just above the top edge of the screen.
    const heightCells = def.maxRow - def.minRow + 1;
    const startY = -(def.minRow + g.oy / g.cell + heightCells + 1.2);
    const distance = -startY * g.cell;
    const duration = this.hurry ? 0.22 : gsap.utils.clamp(0.42, 0.95, Math.sqrt((2 * distance) / (GRAVITY * g.height)));

    Object.assign(p, { y: startY, z: 1.5, alpha: 1, fall: 0, rot: (-Math.PI / 2) * (this.hurry ? 0 : def.spins) });
    const tl = gsap.timeline({ onUpdate: this.markDirty, onComplete: () => this.land(p, !this.hurry) });
    tl.to(p, { y: 0, z: 0, fall: 1, duration, ease: fallEase }, 0);

    // Mid-air rotations: quick, decisive quarter turns that finish well before contact.
    const spins = this.hurry ? 0 : def.spins;
    for (let k = 0; k < spins; k++) {
      tl.to(p, { rot: `+=${Math.PI / 2}`, duration: 0.15, ease: 'back.out(2.2)' }, duration * (0.18 + k * 0.24));
    }
    this.track(tl);
  }

  private land(p: PieceState, impact: boolean) {
    Object.assign(p, { status: 'landed', y: 0, z: 0, rot: 0, fall: 1, alpha: 1 });
    this.landed++;
    this.dirty = true;
    this.o.onLand(this.landed, this.pieces.length);
    if (!impact || this.o.reducedMotion) return this.bake(p);

    // Snap, squash against the board, then settle.
    const settle = gsap
      .timeline({ onUpdate: this.markDirty, onComplete: () => this.bake(p) })
      .to(p, { sy: 0.86, sx: 1.05, duration: 0.05, ease: 'power2.out' })
      .to(p, { sy: 1, sx: 1, duration: 0.38, ease: 'back.out(3)' });
    this.track(settle);

    this.pulses.push({ piece: p.def, age: 0, life: 0.6 });
    // Dust from the cells resting on the lowest row of the piece.
    for (const [c, r] of p.def.cells) {
      if (r === p.def.maxRow) this.burst(c + 0.5, r + 1, 3);
    }
  }

  private bake(p: PieceState) {
    if (p.status !== 'landed' || this.clearing) return;
    this.baked.add(p);
    this.bakeDirty = this.dirty = true;
  }

  private burst(col: number, row: number, count: number) {
    const g = this.g;
    for (let i = 0; i < count; i++) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.sparks.push({
        x: g.ox + col * g.cell + (Math.random() - 0.5) * g.cell * 0.8,
        y: g.oy + row * g.cell,
        vx: dir * g.cell * (1.2 + Math.random() * 2.4),
        vy: -g.cell * (1.5 + Math.random() * 2.5),
        size: Math.max(1.5, g.cell * (0.035 + Math.random() * 0.04)),
        life: 0.45 + Math.random() * 0.4,
        age: 0,
      });
    }
  }
}
