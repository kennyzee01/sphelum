/**
 * A case study: a hero, then chapters, each a run of blocks (compositions). See CASE-STUDIES.md.
 *
 * Every fact comes from the project's case-study file in Aurel/web/src/content/studio/<slug>.ts,
 * the record Pelumi confirmed as the source. Nothing is added to it: where the record has no
 * outcome, the page says what was delivered and where it stands, not what it achieved.
 *
 * Text: *asterisks* mark the words set in the project's accent.
 * Images: public/media/cases/<slug>/<name>-<width>.webp, exported at the widths listed.
 */

export interface Img {
  /** Path without the width: /media/cases/<slug>/<name>. */
  base: string;
  widths: number[];
  w: number;
  h: number;
  alt: string;
  /** Raw screen captures get a device frame; renders that already have one don't. */
  frame?: 'phone' | 'browser';
  /** A photograph: it can be cropped, so it travels sideways through its frame as you scroll. */
  photo?: boolean;
}

/**
 * A piece of the real interface laid over a photograph, moving at its own speed. Positions are
 * percentages of the composition: `x`/`y` its top-left corner, `w` its width; `m*` override them on
 * phones. `speed` is how far it drifts against the photo as you scroll (-1 to 1; 0 holds still).
 */
export interface Layer {
  image: Img;
  x: number;
  y: number;
  w: number;
  mx?: number;
  my?: number;
  mw?: number;
  /** Left out on phones, where the frame is too narrow for every piece. */
  wide?: boolean;
  speed: number;
}

export interface Note {
  title: string;
  text: string;
}

export interface Credit {
  /** Which image it is, in words. */
  what: string;
  source: string;
  /** The photo's page, when the record has its id. */
  url?: string;
  licence: string;
}

export interface Theme {
  /** Page ground, ink and the accent for emphasis. */
  paper: string;
  ink: string;
  accent: string;
  /** Dark chapters. */
  deep: string;
  onDeep: string;
  /** A pale second ground. */
  soft: string;
  display: { family: string; weight: number; italic?: boolean; tracking: string; upper?: boolean };
  /** Google Fonts css2 family query, e.g. 'Cormorant+Garamond:ital,wght@0,500;1,600'. */
  fonts: string;
}

export type Ground = 'paper' | 'soft' | 'deep' | 'accent';

export type Block =
  /** A chapter's opening: small label, very large title, one short paragraph. */
  | { kind: 'opener'; label: string; title: string; text?: string }
  /** Editorial text: a title on one side, paragraphs on the other, optional facts beneath. */
  | { kind: 'prose'; title?: string; body: string[]; facts?: Array<[string, string]> }
  /** One line, very large. */
  | { kind: 'statement'; text: string; note?: string }
  /** One picture edge to edge, travelling sideways through its frame as you scroll. */
  | { kind: 'bleed'; image: Img; caption?: string; title?: string }
  /** A photograph beside a short text. */
  | { kind: 'feature'; image: Img; label?: string; title: string; text: string; flip?: boolean }
  /**
   * A pinned stage: the pictures replace each other as the steps scroll past, and the ground
   * floods to each step's colour. On phones, the steps stack, each with its picture.
   */
  | { kind: 'sequence'; steps: Array<{ image: Img; label?: string; title: string; text: string; ground?: string; ink?: string }> }
  /** Figures counted up, each with what it measures. */
  | { kind: 'numbers'; items: Array<{ value: number; suffix?: string; label: string }>; note?: string }
  /** Survey questions with their results as bars. */
  | { kind: 'survey'; questions: Array<{ q: string; results: Array<[string, number]>; note?: string }>; note?: string }
  | { kind: 'points'; items: Note[]; numbered?: boolean }
  /**
   * One persona, art-directed: a large portrait carrying the name, the facts and story beside it,
   * then goals, frustrations and what motivates them. `lede` takes *accent* words.
   */
  | {
      kind: 'profile';
      image: Img;
      focus?: string;
      name: string;
      facts: Array<[string, string]>;
      lede: string;
      story: string;
      goals: string[];
      pains: string[];
      motivations?: { title: string; items: string[] };
      caption?: string;
    }
  | {
      kind: 'personas';
      personas: Array<{ name: string; meta: string; image?: Img; background: string; goals: string[]; pains: string[] }>;
    }
  /**
   * A photograph in a wide frame, travelling sideways as you scroll, with pieces of the real
   * interface laid over it at their own speeds. `focus` is the photo's object-position on phones.
   */
  | { kind: 'scene'; photo: Img; layers: Layer[]; focus?: string; label?: string; title?: string; text?: string; caption?: string }
  /**
   * A pinned strip of large frames that slides sideways as you scroll; each photo moves against
   * the strip, so it travels through its frame. A slide can carry one piece of the interface.
   */
  | {
      kind: 'reel';
      slides: Array<{ image: Img; label: string; title: string; text?: string; focus?: string; layer?: { image: Img; side: 'left' | 'right' } }>;
    }
  /** Pictures together: `pair`, `trio`, `phones` (a row of phone screens), `track` (a sideways scroll). */
  | { kind: 'gallery'; layout: 'pair' | 'trio' | 'phones' | 'track'; images: Img[]; captions?: string[]; caption?: string }
  | { kind: 'compare'; before: Img; after: Img; labels: [string, string]; caption: string }
  /** Features compared across products: a tick or a dash in each cell. */
  | { kind: 'table'; columns: string[]; rows: Array<{ name: string; cells: boolean[] }>; caption?: string }
  /**
   * A full-length page capture in a browser window: as you scroll past, the page scrolls through
   * the window from its top to its foot.
   */
  | { kind: 'page'; image: Img; label?: string; title?: string; text?: string; caption?: string }
  /** A screen with numbered notes, and optional screens beside it. */
  | { kind: 'annotated'; image: Img; side?: Img[]; marks: Array<Note & { x: number; y: number }>; caption?: string }
  | {
      kind: 'palette';
      colours: Array<{ name: string; hex: string; role: string }>;
      note?: string;
      /** Left out when the source doesn't name the typeface. */
      type?: { family: string; text: string };
    }
  /**
   * A film: it plays by itself in view. `sound` only when the file has a soundtrack (it gets a sound
   * control). `autoplay: false` waits for a press; `loop` starts it again at the end; `fit: 'cover'`
   * fills the 16:9 screen instead of showing the whole frame. `srcSmall`, a lighter encode (720p),
   * is what phones and small tablets load instead of `src`.
   */
  | {
      kind: 'film';
      src: string;
      srcSmall?: string;
      poster: string;
      label: string;
      duration?: string;
      sound?: boolean;
      autoplay?: boolean;
      loop?: boolean;
      fit?: 'contain' | 'cover';
    }
  /** One picture in the column with an optional caption; `wide` lets it run past the text column. */
  | { kind: 'image'; image: Img; caption?: string; wide?: boolean }
  /** A YouTube or Vimeo video, embedded. Other hosts are refused. */
  | { kind: 'embed'; url: string; title: string; caption?: string }
  /** A short band beside the real website: one line and the live-site button (only if it has one). */
  | { kind: 'live'; text: string }
  /**
   * A video slot from ./media.ts. Shown once its file exists; until then the block is left out,
   * or, given `stillCaption`, its still stands in as an ordinary image.
   */
  | { kind: 'video'; slot: string; still?: Img; stillCaption?: string };

export interface Chapter {
  /** Shown in the progress bar. */
  label: string;
  ground?: Ground;
  blocks: Block[];
}

export interface CaseStudy {
  slug: string;
  name: string;
  category: string;
  /** Meta description. */
  description: string;
  theme: Theme;
  hero: {
    /** `photo`: a photograph full-bleed under the title. `stage`: the title on the page, the picture rising beneath it. */
    layout: 'photo' | 'stage';
    title: string;
    lead: string;
    image: Img;
    /** A portrait picture for phones, when the main one is landscape. */
    phoneImage?: Img;
    /** `photo` only: the photo's object-position on phones, when it has no phoneImage. */
    focus?: string;
    /** `photo` only: pieces of the interface over the photograph. */
    layers?: Layer[];
    facts: Array<[string, string]>;
  };
  chapters: Chapter[];
  /** The last word, before the next project. */
  closing: string;
  /** Where each stock photograph came from. Kept as a record; not shown on the page. */
  credits: Credit[];
}

/** An image exported at `widths`; w × h is the largest. */
export const img = (slug: string, name: string, w: number, h: number, widths: number[], alt: string, frame?: Img['frame']): Img => ({
  base: `/media/cases/${slug}/${name}`,
  widths,
  w,
  h,
  alt,
  ...(frame ? { frame } : {}),
});

/** A photograph, which the page may crop and move inside its frame. */
export const photo = (slug: string, name: string, w: number, h: number, widths: number[], alt: string): Img => ({
  ...img(slug, name, w, h, widths, alt),
  photo: true,
});
