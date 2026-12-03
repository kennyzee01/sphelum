/**
 * Words and switches that used to be written into the components, kept here so the CMS can change
 * them. Every default is the site's own text, unchanged: with the CMS off, the site reads exactly
 * as before. src/cms/apply.ts overwrites these from the published content before the first render.
 */

import type { SectionDocs, SettingsDocs } from './docs';

export const copy = {
  hero: { headline: ['A little jump', 'goes a long way.'] },
  wall: { title: 'WALL OF FAME' },
  contact: {
    eyebrow: 'The final destination',
    title: ['Every great ', 'adventure ', 'starts somewhere.'],
    support: 'Have a product to build, an idea to explore or a challenge worth solving? Let’s make something happen.',
    cta: 'Let’s work together.',
  } satisfies SectionDocs['contact'],
  footer: {
    title: ['Game Over? ', 'Not Quite.'] as [string, string],
    credit: 'Designed and built by Sphelum',
    works: [
      { slug: 'aura', kind: 'Website' },
      { slug: 'grouby', kind: 'App' },
    ],
  } satisfies SectionDocs['footer'],
  buttons: {
    letsConnect: 'Let’s connect',
    viewCaseStudy: 'View case study',
    viewLiveSite: 'View the live site',
    startProject: 'Start a project like this',
    playNext: 'Play next level',
    backToPortfolio: 'Back to the portfolio',
  } satisfies SettingsDocs['buttons'],
  /** Sections that can be switched off, and the order of the middle three. */
  // The Wall of Fame always shows: the hero's world runs straight into it.
  visible: { journey: true, powerups: true, testimonials: true },
  order: ['journey', 'powerups', 'testimonials'] as SectionDocs['layout']['order'],
  site: {
    title: 'Pelumi — Portfolio',
    description: 'Pelumi — personal portfolio.',
    themeColor: '#050505',
    preloader: true,
  } as SettingsDocs['site'],
  /** True while an admin previews drafts (/?preview, /work/<slug>?preview). */
  preview: false,
};
