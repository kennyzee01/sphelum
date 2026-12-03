import { loadCaseFromCms } from '../cms/public';
import { casePages, cmsCards } from './links';
import type { CaseStudy } from './types';

/** Each case study loads as its own chunk. The order and the list of pages are in ./links.ts. */
export const caseLoaders: Record<string, () => Promise<CaseStudy>> = {
  aura: () => import('./aura').then((m) => m.aura),
  grouby: () => import('./grouby').then((m) => m.grouby),
  dreamfund: () => import('./dreamfund').then((m) => m.dreamfund),
  passpadi: () => import('./passpadi').then((m) => m.passpadi),
  homiez: () => import('./homiez').then((m) => m.homiez),
  suresay: () => import('./suresay').then((m) => m.suresay),
  athletiq: () => import('./athletiq').then((m) => m.athletiq),
  nexora: () => import('./nexora').then((m) => m.nexora),
  noma: () => import('./noma').then((m) => m.noma),
  newcly: () => import('./newcly').then((m) => m.newcly),
  'urban-threads': () => import('./urban-threads').then((m) => m.urbanThreads),
  'ag-luxury': () => import('./ag-luxury').then((m) => m.agLuxury),
};

/** Names and preview images for the next-project hand-off, without loading the next case. */
export const caseCards: Record<string, { name: string; category: string; image: string }> = {
  aura: { name: 'Aura', category: 'Website design and development', image: '/media/work/aura-1600.webp' },
  grouby: { name: 'Grouby', category: 'Product design', image: '/media/work/grouby-1600.webp' },
  dreamfund: { name: 'Dreamfund', category: 'Website design and development', image: '/media/work/dreamfund-1600.webp' },
  passpadi: { name: 'Passpadi', category: 'Product design', image: '/media/projects/passpadi-900.webp' },
  homiez: { name: 'Homiez', category: 'Product design', image: '/media/projects/homiez-900.webp' },
  suresay: { name: 'SureSay', category: 'Product design', image: '/media/work/suresay-1600.webp' },
  athletiq: { name: 'AthletiQ', category: 'Product design', image: '/media/projects/athletiq-900.webp' },
  nexora: { name: 'Nexora', category: 'Website development', image: '/media/work/nexora-1600.webp' },
  noma: { name: 'Noma', category: 'Product design and development', image: '/media/work/noma-1600.webp' },
  newcly: { name: 'Newcly', category: 'Website design', image: '/media/projects/newcly-900.webp' },
  'urban-threads': { name: 'Urban Threads', category: 'Website design', image: '/media/projects/urban-threads-900.webp' },
  'ag-luxury': { name: 'AG Luxury', category: 'Website design', image: '/media/projects/ag-luxury-900.webp' },
};

export const caseOrder = casePages;

/**
 * A case study page: the CMS's published version when it has one, otherwise the bundled file.
 * Null when neither exists (or it isn't in the published list).
 */
export async function loadCase(slug: string): Promise<CaseStudy | null> {
  if (!casePages.includes(slug)) return null;
  const fromCms = await loadCaseFromCms(slug);
  if (fromCms) return fromCms;
  const bundled = caseLoaders[slug];
  return bundled ? bundled() : null;
}

/** The next-project card, from the CMS's list or the bundled one. */
export const caseCard = (slug: string) => {
  const c = cmsCards[slug];
  if (c) return { name: c.name, category: c.category, image: c.image || caseCards[slug]?.image || '' };
  return caseCards[slug];
};

export const nextCase = (slug: string) => caseOrder[(caseOrder.indexOf(slug) + 1) % caseOrder.length];
