/**
 * Weighted readiness tracker. Progress only counts work that genuinely succeeded:
 * a failed or timed-out task settles (so the preloader can move on) but adds nothing,
 * which means the counter never claims something loaded when it didn't.
 */

export interface LoadTask {
  id: string;
  /** Relative cost of the task; heavier resources move the counter further. */
  weight: number;
  /** Give up after this many ms so one bad resource can't hold the site hostage. */
  timeout: number;
  run: () => Promise<unknown>;
}

export type TaskStatus = 'pending' | 'loaded' | 'failed' | 'timeout';

export interface LoadReport {
  ok: boolean;
  statuses: Record<string, TaskStatus>;
}

export class LoadTracker {
  readonly settled: Promise<LoadReport>;
  private total: number;
  private loadedWeight = 0;
  private statuses: Record<string, TaskStatus> = {};

  constructor(tasks: LoadTask[]) {
    this.total = tasks.reduce((sum, t) => sum + t.weight, 0) || 1;
    this.settled = Promise.all(tasks.map((t) => this.runTask(t))).then(() => ({
      ok: Object.values(this.statuses).every((s) => s === 'loaded'),
      statuses: { ...this.statuses },
    }));
  }

  /** 0 → 1, by weight of successfully completed tasks. */
  get progress() {
    return this.loadedWeight / this.total;
  }

  private async runTask(task: LoadTask) {
    this.statuses[task.id] = 'pending';
    let timer = 0;
    const timeout = new Promise<'timeout'>((resolve) => {
      timer = window.setTimeout(() => resolve('timeout'), task.timeout);
    });
    try {
      const result = await Promise.race([task.run().then(() => 'loaded' as const), timeout]);
      this.statuses[task.id] = result;
      if (result === 'loaded') this.loadedWeight += task.weight;
      else console.warn(`[preloader] "${task.id}" timed out after ${task.timeout}ms; continuing without it.`);
    } catch (error) {
      this.statuses[task.id] = 'failed';
      console.warn(`[preloader] "${task.id}" failed; continuing without it.`, error);
    } finally {
      clearTimeout(timer);
    }
  }
}
