/**
 * Which projects have a case study page, in portfolio order. Kept apart from the content so the
 * homepage can link to the pages without loading them. Add a slug here with its loader in
 * ./index.ts. With the CMS on, the published case studies replace this list (setCaseIndex).
 *
 * Left out on purpose (Pelumi's decision): Nuvia, Passpadi Website and Spotify Halloween.
 */
export const casePages = ['aura', 'grouby', 'dreamfund', 'passpadi', 'homiez', 'suresay', 'athletiq', 'nexora', 'noma', 'newcly', 'urban-threads', 'ag-luxury'];

/** A published case study as the CMS lists it: its page, its project and its next-project card. */
export interface CaseCard {
  key: string;
  project: string | null;
  name: string;
  category: string;
  image?: string;
}

/** Case page → its project's slug, where they differ. */
const caseProject: Record<string, string> = {};
/** Cards for case pages the bundle doesn't have (made in the CMS). */
export const cmsCards: Record<string, CaseCard> = {};

export const hasCasePage = (slug: string) => casePages.includes(slug);

export const caseHref = (slug: string) => `/work/${slug}`;

/**
 * Projects with a deployed website, each checked to load before it was listed. A case study shows
 * "View the live site" only for a project listed here: add a URL to give its page the button.
 * With the CMS on, each project's own live URL replaces this list.
 */
export const liveSites: Record<string, string> = {
  aura: 'https://aura-one-pi-36.vercel.app/',
  dreamfund: 'https://dreamfunds.vercel.app/',
  nexora: 'https://nexora-six-omega-87.vercel.app/',
};

/** The live site of a case page's project. */
export const liveSite = (slug: string): string | undefined => liveSites[caseProject[slug] ?? slug];

/** Where a project goes when it is clicked anywhere on the site: its case study, if it has one. */
export const projectHref = (slug: string) => {
  const page = Object.keys(caseProject).find((k) => caseProject[k] === slug) ?? (hasCasePage(slug) ? slug : undefined);
  return page ? caseHref(page) : undefined;
};

/** The CMS's published case studies and live sites, in place of the lists above (src/cms/apply.ts). */
export function setCaseIndex(cases: CaseCard[] | null, live?: Record<string, string> | null) {
  if (cases) {
    casePages.splice(0, casePages.length, ...cases.map((c) => c.key));
    for (const k of Object.keys(caseProject)) delete caseProject[k];
    for (const c of cases) {
      if (c.project) caseProject[c.key] = c.project;
      cmsCards[c.key] = c;
    }
  }
  if (live) {
    for (const k of Object.keys(liveSites)) delete liveSites[k];
    Object.assign(liveSites, live);
  }
}
