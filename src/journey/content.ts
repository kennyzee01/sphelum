/**
 * The case study journey: six levels, one project each.
 *
 * The words started from each project's case study file in
 * Aurel/web/src/content/studio/<slug>.ts (the hero's title, lead and facts), then were edited
 * for the level: a short statement, one line of context and compact facts. `role` is the case
 * study's Discipline, `platform` its Platform, `year` its Year where it has one. Studio
 * attribution is left out on purpose: this is Pelumi's personal portfolio.
 *
 * Images are the case studies' own exports, copied to public/media/work/<slug>-<w>.webp:
 *   aura       studio/aura/hero            the live website's hero
 *   grouby     studio/grouby/photo-table   the Fruits screen on a phone, on a kitchen table
 *   nexora     studio/nexora/hero          the website's hero
 *   noma       studio/noma/cover           three app screens
 *   dreamfund  studio/dreamfund/photo-cafe the website on a laptop
 *   suresay    studio/suresay/photo-office the app in hand
 *
 * `href` is the project's case study page (/work/<slug>) once it has one (src/cases/index.ts);
 * until then it is a placeholder that points nowhere, and `placeholder` stays true.
 */

import { caseHref, hasCasePage } from '../cases/links';

export interface CaseStudy {
  slug: string;
  name: string;
  category: string;
  /** The case study's headline; *asterisks* mark the words set in the accent. */
  tagline: string;
  intro: string;
  role: string;
  platform?: string;
  year?: string;
  image: { src: string; srcSmall: string; width: number; height: number; alt: string };
  /** The project's own accent colour (its case study theme), used for a small marker only. */
  accent: string;
  href: string;
  placeholder: boolean;
}

const image = (slug: string, width: number, height: number, alt: string) => ({
  src: `/media/work/${slug}-1600.webp`,
  srcSmall: `/media/work/${slug}-900.webp`,
  width,
  height,
  alt,
});

const studies: CaseStudy[] = [
  {
    slug: 'aura',
    name: 'Aura',
    category: 'Digital experience',
    tagline: 'A scent *that stays.*',
    intro: 'A digital flagship for AURA, taking its fragrance identity from Figma concept to a live, motion-⁠led experience.', // the word joiner keeps "motion-led" on one line
    role: 'Design, Motion & Development',
    platform: 'Web · Desktop & Mobile',
    year: '2026',
    image: image('aura', 1600, 900, 'The AURA hero: “Not Just a Scent. It’s a Presence.” beside a woman against a blue sky holding the Dilla Lucci bottle out to the camera, with product cards on the right.'),
    accent: '#A26A12',
    href: '#case-study-aura',
    placeholder: true,
  },
  {
    slug: 'grouby',
    name: 'Grouby',
    category: 'Product design',
    tagline: 'Groceries, shopped by *someone you trust.*',
    intro: 'Meet Grouby. A personal shopper for the groceries you don’t have time to get.',
    role: 'Product & UI/UX Design',
    platform: 'Mobile app',
    image: image('grouby', 1600, 1067, 'The Grouby Fruits screen on a phone on a wooden kitchen table, beside a cup of coffee.'),
    accent: '#26AE60',
    href: '#case-study-grouby',
    placeholder: true,
  },
  {
    slug: 'nexora',
    name: 'Nexora',
    category: 'Website development',
    tagline: 'Know where your *money stands.*',
    intro: 'A landing page and product film for Nexora, a financial operations platform concept.',
    role: 'Design, Illustration, Motion & Development',
    platform: 'Web · Desktop & Mobile',
    year: '2026',
    image: image('nexora', 1600, 1000, 'The Nexora hero: “Know where your money stands.” beside an isometric line drawing of a device showing a cash position, joined to lanes of payments and invoices.'),
    accent: '#737373',
    href: '#case-study-nexora',
    placeholder: true,
  },
  {
    slug: 'noma',
    name: 'Noma',
    category: 'Product design and development',
    tagline: 'Find somewhere *worth experiencing.*',
    intro: 'A travel discovery and planning app for people who want to go somewhere, but don’t yet know where.',
    role: 'Product & Interaction Design, Motion, Development',
    platform: 'iOS & Android · Expo',
    year: '2026',
    image: image('noma', 1600, 1000, 'Three NOMA screens on a pale blue field: Home around Lagos, the Kyoto destination page in front, and Inspire Me results with Amalfi Coast as the best match.'),
    accent: '#2288ED',
    href: '#case-study-noma',
    placeholder: true,
  },
  {
    slug: 'dreamfund',
    name: 'Dreamfund',
    category: 'Website design and development',
    tagline: 'Making education possible, *one payment at a time.*',
    intro: 'The landing page for Dreamfund, a school-fee platform, from Figma design to live website.',
    role: 'Web & UI Design, Front-end Development',
    platform: 'Web · Desktop, Tablet & Mobile',
    year: '2026',
    image: image('dreamfund', 1600, 1066, 'The Dreamfund website open on a laptop on a café table: “Making Education Possible, One Payment at a Time.”'),
    accent: '#185BB6',
    href: '#case-study-dreamfund',
    placeholder: true,
  },
  {
    slug: 'suresay',
    name: 'SureSay',
    category: 'Product design',
    tagline: 'Reviews you can *actually trust.*',
    intro: 'Meet SureSay. A Nigerian app for authentic reviews.',
    role: 'Product & UI/UX Design, Logo',
    platform: 'Mobile app',
    image: image('suresay', 1600, 1067, 'A hand holding a phone showing the SureSay reviews feed, in a softly lit office.'),
    accent: '#04C192',
    href: '#case-study-suresay',
    placeholder: true,
  },
];

export const caseStudies: CaseStudy[] = studies.map((c) =>
  hasCasePage(c.slug) ? { ...c, href: caseHref(c.slug), placeholder: false } : c,
);

/** World 1, levels 1-1 to 1-6: the hero's level is World 1-1's opening. */
export const levelName = (i: number) => `1-${i + 1}`;

export const journeyIntro = {
  eyebrow: `${caseStudies.length} levels · ${caseStudies.length} case studies`,
  title: ['Selected', 'work'],
};
