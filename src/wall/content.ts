/**
 * The Wall of Fame: curated from the Aurel project files (Aurel/web).
 *
 * The wall shows Aurel Studio's creative work only. Aurel Engineering material (the
 * residential electrical walkthrough and the electrical-layout tool films) is left out.
 * Films are short excerpts re-encoded for the web at one size (854 × 480, H.264, no audio,
 * faststart) from:
 *   aura       Aurel/web/public/assets/studio/aura/aura-film-1080.mp4
 *   grouby     Aurel/web/public/assets/studio/grouby/grouby-film-720.mp4
 *   savora     Aurel/web/public/assets/savora/savora-film-720.mp4
 *   noma       Aurel/web/public/assets/studio/noma/noma-film-720.mp4
 *   dreamfund  Aurel/web/public/assets/studio/dreamfund/dreamfund-film.mp4
 *   nexora     Aurel/web/public/assets/studio/nexora/nexora-film-720.mp4
 *   mori       Aurel/web/public/media/home/project-5.mp4 (Aurel homepage gallery; 5:4, centre-cropped to 16:9)
 * Names never appear on the wall; they label the films for assistive technology only.
 */

export interface WallFilm {
  slug: string;
  name: string;
  /** Sources by width; the player picks the smallest that covers the frame. */
  sources: { src: string; width: number }[];
  poster: string;
  /** Describes the film for people who can't see it. */
  description: string;
}

const media = (name: string) => `/media/wall/${name}`;
const film = (slug: string, name: string, description: string, wide = false): WallFilm => ({
  slug,
  name,
  sources: [
    { src: media(`${slug}-854.mp4`), width: 854 },
    ...(wide ? [{ src: media(`${slug}-1280.mp4`), width: 1280 }] : []),
  ],
  poster: media(`${slug}.webp`),
  description,
});

/** Filmstrip order: alternating websites and apps, so neighbours never look alike. */
export const wallFilms: WallFilm[] = [
  film(
    'aura',
    'Aura',
    'Film of the Aura website, a landing page for a fragrance house: the brand mark, then the hero with a woman holding the perfume bottle against a blue sky.',
    true,
  ),
  film('grouby', 'Grouby', 'Film of the Grouby grocery app: “Skip the market rush.” beside the app on a phone, then its screens.'),
  film('nexora', 'Nexora', 'Film of the Nexora landing page for a financial operations platform: isometric tools, a bank, invoicing and a spreadsheet, assembling into one view.'),
  film('savora', 'Savora', 'Film of the Savora food app: a man on a sofa wondering what to eat, then the Meal Match flow on a phone.'),
  film('mori', 'Mori', 'Film of the Mori dining website: “Enjoy good food, with a better company.”, the menu and the restaurant’s story.'),
  film('noma', 'Noma', 'Film of the Noma travel app: the Home screen, “Where to next?”, and the Inspire Me flow.'),
  film('dreamfund', 'Dreamfund', 'Film of the Dreamfund website: “Making Education Possible, One Payment at a Time.”'),
];

export interface Metric {
  /** The figure as displayed. `null` marks an editable placeholder: it is never shown in production. */
  figure: string | null;
  label: string;
  note?: string;
}

/**
 * Figures beneath the wall. Nothing here is estimated:
 *   50+ and $1.6M+  copied exactly from Aurel's published metrics (Aurel/web/src/content/metrics.ts)
 *   20+ and 5+      supplied by Pelumi
 * A metric without a verified figure stays `null`: it shows as a flagged placeholder in
 * development and is left out of the built site until a real figure is filled in.
 */
export const metrics: Metric[] = [
  { figure: '50+', label: 'Digital products designed', note: 'Through Aurel Studio' },
  { figure: '20+', label: 'Brands and businesses worked with', note: 'Across different industries' },
  { figure: '$1.6M+', label: 'Capital raised by client companies', note: 'Across Aurel Studio clients' },
  { figure: '5+', label: 'Years of creative practice', note: 'Independent creative practice' },
];

export const closing = {
  lines: ['Every great', 'thing starts', 'with a jump'],
  support: 'Sometimes all it takes is an idea, a little curiosity and the courage to make the first move.',
  /** Opens the Let's connect modal (src/connect). */
  cta: { label: 'Let’s connect' },
};
