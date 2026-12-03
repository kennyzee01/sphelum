/**
 * Portfolio projects, in navigation order (Pelumi's inventory: product design first, then
 * web, visual and creative work).
 *
 * Sources, nothing paraphrased or invented:
 *   - Case studies: Aurel/web/src/content/studio/<slug>.ts. `category` is the case's
 *     category, `summary` its one-line summary (caseSummary), `year` its Year fact,
 *     `responsibilities` its Discipline fact, `tools` its Tools fact, the preview its card
 *     image (or, for the six in the case-study journey, the journey's image) with its alt.
 *   - Spotify Halloween: Aurel/web/src/content/works.ts (an independent concept, not
 *     commissioned by or affiliated with Spotify).
 *   - Passpadi website: images only (Aurel/web/public/assets/studio/passpadi-website); no
 *     written record, so its summary only names what the page is.
 *   - Nuvia: its campaign graphics (Downloads/Graphics Nuvia; the preview is 26.jpg, cropped
 *     square) and its app's build plan. The summary uses only what those say.
 * Pelumi led the design on every project. `role` says which side of the work each one
 * shows, read from its Discipline fact (kept in `responsibilities`), always at lead level.
 *
 * Not included, because no record or image of them exists in the project files yet:
 * Blueprint and the Aurel website. Add them here when their material is available.
 *
 * `projects` is the whole archive (the Works overlay). The hero level has five question
 * blocks (src/hero/game/level.ts): `featuredProjects` is the five it presents, in order.
 */

import { projectHref } from '../cases/links';
import { caseStudies } from '../journey/content';

export type AccentName = 'red' | 'blue' | 'green' | 'yellow' | 'cyan';

export interface Project {
  /** URL-safe identifier. */
  slug: string;
  name: string;
  category: string;
  /** Only where the project's record gives one. */
  year?: string;
  /** One or two sentences. */
  summary: string;
  role: string;
  /** The project's own list of responsibilities, kept alongside the role. */
  responsibilities?: string;
  tools: string[];
  preview: {
    /** Path under /public, e.g. '/projects/atlas.jpg'. Leave empty to show the placeholder. */
    src?: string;
    alt: string;
  };
  /** Gaming accent used for the preview placeholder and small highlights. */
  accent: AccentName;
  /** Its case study page, when it has one: every link to the project goes there. */
  href?: string;
}

const accents: AccentName[] = ['red', 'blue', 'yellow', 'green', 'cyan'];

/** A project that is also a level of the case-study journey: its preview is the journey's. */
const journey = (slug: string) => {
  const c = caseStudies.find((s) => s.slug === slug)!;
  return {
    preview: { src: c.image.srcSmall, alt: c.image.alt },
  };
};
const media = (file: string, alt: string) => ({
  src: `/media/projects/${file}`,
  alt,
});

const list: Omit<Project, 'accent'>[] = [
  /* Product design / digital products ------------------------------------------------ */
  {
    slug: 'aura',
    name: 'Aura',
    category: 'Website design and development',
    role: 'Lead Designer & Creative Developer',
    year: '2026',
    summary:
      'A landing page for a fragrance house, built from a Figma design into a scroll-choreographed website where one perfume bottle carries the story. Live, and still in development.',
    responsibilities: 'Web design, Creative development, Motion design, Front-end development',
    tools: [],
    ...journey('aura'),
  },
  {
    slug: 'grouby',
    name: 'Grouby',
    category: 'Product design',
    role: 'Lead Product Designer',
    summary:
      'A grocery app that matches busy buyers with verified personal shoppers, with prices agreed before payment.',
    responsibilities: 'Product design, UI/UX',
    tools: ['Figma', 'Miro', 'Photoshop', 'Google Forms'],
    ...journey('grouby'),
  },
  {
    slug: 'dreamfund',
    name: 'Dreamfund',
    category: 'Website design and development',
    role: 'Lead Web & UI Designer',
    year: '2026',
    summary:
      'The landing page for a school-fee platform, speaking to schools and parents, built as a live website with its product interfaces drawn in code.',
    responsibilities: 'Web design, UI design, Front-end development',
    tools: [],
    ...journey('dreamfund'),
  },
  {
    slug: 'passpadi',
    name: 'Passpadi App',
    category: 'Product design',
    role: 'Product Design Lead · Client project',
    summary:
      'An AI study companion that turns notes into quizzes, explains tough questions step by step and simulates real exams.',
    responsibilities: 'Product design, UI/UX',
    tools: [],
    preview: media('passpadi-900.webp', 'A Passpadi quiz on an iPhone, leaning against a blue chair.'),
  },
  {
    slug: 'homiez',
    name: 'Homiez',
    category: 'Product design',
    role: 'Lead UX/UI Designer',
    summary: 'A roommate-matching app that helps students find the right roommate by vibe, budget and location.',
    responsibilities: 'Product design, UI/UX',
    tools: ['Figma', 'Miro', 'Photoshop', 'Google Forms'],
    preview: media('homiez-900.webp', 'A Homiez profile on an iPhone, set on dark sand.'),
  },
  {
    slug: 'suresay',
    name: 'SureSay',
    category: 'Product design',
    role: 'Product Design & Identity Lead',
    summary:
      'A Nigerian reviews app built around trust, with verified buyers, photo reviews, comments, voting and flagging.',
    responsibilities: 'Product design, UI/UX, logo',
    tools: ['Figma', 'Miro', 'Microsoft Excel'],
    ...journey('suresay'),
  },
  {
    slug: 'athletiq',
    name: 'AthletiQ',
    category: 'Product design',
    role: 'UX/UI Design Lead',
    summary:
      'A fitness app that keeps workouts, meals, schedules and progress in one place, so staying consistent gets easier.',
    responsibilities: 'Product design, UI/UX',
    tools: ['Figma', 'Miro', 'Photoshop', 'Google Forms'],
    preview: media('athletiq-900.webp', 'An AthletiQ dashboard on a MacBook, set on a dark stone pedestal.'),
  },
  {
    slug: 'nexora',
    name: 'Nexora',
    category: 'Website development',
    role: 'Design Lead: Web, Illustration & Motion',
    year: '2026',
    summary:
      'A landing page and 24-second product film for a financial operations concept, drawn and animated from one isometric illustration kit.',
    responsibilities: 'Web design, Illustration, Motion design, Front-end development',
    tools: [],
    ...journey('nexora'),
  },
  {
    slug: 'noma',
    name: 'Noma',
    category: 'Product design and development',
    role: 'Product Design Lead: Interaction & Motion',
    year: '2026',
    summary:
      'A travel app for people who want to go somewhere but don’t know where yet: discover a place through a photo, a video or a mood, then plan the days.',
    responsibilities: 'Product design, Interaction design, Motion design, Mobile development',
    tools: [],
    ...journey('noma'),
  },

  {
    slug: 'nuvia',
    name: 'Nuvia',
    category: 'Product design',
    role: 'Product Design & Direction',
    summary:
      'An invoicing and payments product for businesses: compliant invoices, payment links and automated payment reminders.',
    responsibilities: 'Product design, campaign graphics',
    tools: [],
    preview: media(
      'nuvia-900.webp',
      'A Nuvia graphic: “Start issuing compliant invoices” above a Nuvia invoice with its items, VAT and total, on a deep teal field.',
    ),
  },

  /* Web design / visual design / creative -------------------------------------------- */
  {
    slug: 'passpadi-website',
    name: 'Passpadi Website',
    category: 'Website design',
    role: 'Lead Web Designer',
    summary: 'The website for Passpadi, the AI study companion and exam question generator.',
    tools: [],
    preview: media(
      'passpadi-website-900.webp',
      'The Passpadi website on a laptop: “Your AI Study Companion & Exam Question Generator”, with app store buttons, beside the app’s home screen on a phone.',
    ),
  },
  {
    slug: 'newcly',
    name: 'Newcly',
    category: 'Website design',
    role: 'Lead Website Designer',
    summary: 'A dark, fast-paced website for a studio that builds premium websites and brands at record speed.',
    responsibilities: 'Website design',
    tools: [],
    preview: media(
      'newcly-900.webp',
      'Explore case studies: a carousel of tilted cards with a legal-services website, FitBloom, in front, and View Case Study.',
    ),
  },
  {
    slug: 'urban-threads',
    name: 'Urban Threads',
    category: 'Website design',
    role: 'Lead E-commerce Designer',
    summary:
      'An e-commerce website for a Gen Z streetwear brand, bold, minimal and built around drops, trends and self-expression.',
    responsibilities: 'Website design, e-commerce',
    tools: [],
    preview: media(
      'urban-threads-900.webp',
      'The Urban Threads home page hero: two models in red and orange streetwear against a red and ochre wall, “Buy one, Get one free. Code: Swagwi”, with Shop now and Learn more, above This Week’s Drop.',
    ),
  },
  {
    slug: 'ag-luxury',
    name: 'AG Luxury',
    category: 'Website design',
    role: 'Lead Web & UX/UI Designer',
    year: '2025',
    summary:
      'A landing page for a luxury real estate brand that reflects sophistication, exclusivity and timeless elegance while staying easy to navigate.',
    responsibilities: 'Web design, UI/UX',
    tools: [],
    preview: media(
      'ag-luxury-900.webp',
      'The AG Luxury hero: “Live Where Luxury Feels Like Home”, with Schedule a tour, beside an arched photo of a modern apartment block with planted balconies.',
    ),
  },
  {
    slug: 'spotify-halloween',
    name: 'Spotify Halloween',
    category: 'Visual design · Independent concept',
    role: 'Concept & Visual Design',
    summary:
      'An independent concept: a Halloween theme for the Spotify app. Not commissioned by or affiliated with Spotify.',
    tools: [],
    preview: media(
      'spotify-halloween-800.webp',
      'Independent concept: “Happy Halloween” over an iPhone showing a Halloween-themed Spotify splash screen, with a hanging lantern and a haunted forest behind.',
    ),
  },
];

/** Replaced in place by the CMS (src/cms/apply.ts), so every importer sees the published list. */
export const projects: Project[] = list.map((p, i) => ({
  ...p,
  accent: accents[i % accents.length],
  href: projectHref(p.slug),
}));

/** The five the hero's level presents, block by block, in this order. */
export const featuredProjects: Project[] = ['aura', 'grouby', 'noma', 'suresay', 'dreamfund'].map(
  (slug) => projects.find((p) => p.slug === slug)!,
);

/** The CMS's projects, and the hero's choice of them, in place of the lists above. */
export function setProjects(next: Project[], featured: string[]) {
  projects.splice(0, projects.length, ...next);
  const chosen = featured.map((slug) => next.find((p) => p.slug === slug)).filter((p): p is Project => !!p);
  featuredProjects.splice(0, featuredProjects.length, ...chosen);
}
