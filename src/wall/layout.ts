/**
 * Wall compositions in tile units (x right, y down from the wall's top course).
 * The wall has one opening: a long horizontal channel the filmstrip travels through.
 * It keeps whole courses of brick around it, and all sizes are whole tiles, so bricks
 * never get cut: the wall is always built from complete blocks.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WallPlan {
  cols: number;
  rows: number;
  /** The channel the films travel through. */
  strip: Box;
}

const ratio = 9 / 16;
/** Courses of brick above and below the channel. */
const ABOVE = 2;
const BELOW = 2;
/** The width (CSS px) one film should have on screen; the channel height follows from it. */
const FILM_TARGET = 600;

/**
 * A wall `cols` tiles wide with a full-width channel. The channel's height sets the films'
 * size: roughly one film per 600 CSS px of opening (between 1.2 and 2.6 at once), bounded
 * by `maxRows` where the wall has to fit a stage.
 */
export function stripPlan(cols: number, scale: number, maxRows = Infinity): WallPlan {
  const w = cols - 2;
  const visible = Math.min(2.6, Math.max(1.2, (w * 16 * scale) / FILM_TARGET));
  const h = Math.max(4, Math.min(Math.round((w / visible) * ratio), maxRows - ABOVE - BELOW));
  return { cols, rows: ABOVE + h + BELOW, strip: { x: 1, y: ABOVE, w, h } };
}
