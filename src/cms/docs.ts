/**
 * The shapes of what the CMS stores (supabase/migrations/0001_cms.sql, table `entries`). Each entry
 * has a type and a key; its `data` (live) and `draft` (working copy) take the shape below.
 *
 *   project      key = slug. One record per project: the hero, the Works list, the case-study
 *                journey and every link to its case study read it.
 *   case         key = slug (/work/<key>). The page itself, in the blocks of src/cases/types.ts,
 *                linked to its project.
 *   testimonial  key = an id.
 *   section      key = a homepage section (see SectionDocs).
 *   settings     key = a settings group (see SettingsDocs).
 *
 * The site's bundled content (src/cms/bundled.ts) is the same content in these shapes: it seeds
 * the CMS and stands in whenever the CMS can't be reached.
 */

import type { CaseStudy } from '../cases/types';
import type { PowerUp } from '../powerups/content';
import type { Testimonial } from '../testimonials/content';
import type { Metric, WallFilm } from '../wall/content';

export type EntryType = 'project' | 'case' | 'testimonial' | 'section' | 'settings';
export type EntryStatus = 'draft' | 'published' | 'archived';
export type AccentName = 'red' | 'blue' | 'green' | 'yellow' | 'cyan';

export interface Picture {
  src: string;
  alt: string;
}

export interface ProjectDoc {
  name: string;
  category: string;
  year?: string;
  /** One or two sentences: the project card and the Works list. */
  summary: string;
  /** The longer description, for the case study's opening and search engines. */
  description?: string;
  tagline?: string;
  role: string;
  responsibilities?: string;
  team?: string[];
  tools: string[];
  platform?: string;
  accent?: AccentName;
  /** The project's picture on its card and in the Works list. */
  thumbnail: Picture;
  heroImage?: Picture;
  gallery?: Picture[];
  videos?: Array<{ src: string; poster?: string; label: string }>;
  /** Its deployed website: shown as "View the live site" only when set. */
  liveUrl?: string;
  /** Its level in Selected work (the case-study journey), when it is one. */
  level?: {
    tagline: string;
    intro: string;
    image: { src: string; srcSmall: string; width: number; height: number; alt: string };
    /** Hex colour for the level's small markers. */
    accent: string;
  };
}

export type CaseDoc = CaseStudy & {
  seo?: { title?: string; description?: string };
  /** The picture on the next-project card. */
  cover?: string;
};

export type TestimonialDoc = Omit<Testimonial, 'id'> & { visible?: boolean };

export interface NavItem {
  label: string;
  /** A section heading id on the homepage (e.g. journey-title), or a URL. */
  target: string;
  external?: boolean;
  visible: boolean;
}

export interface SectionDocs {
  hero: { headline: string[]; projects: string[] };
  wall: {
    title: string;
    films: WallFilm[];
    metrics: Metric[];
    closing: { lines: string[]; support: string; cta: { label: string } };
  };
  journey: { visible: boolean; title: string[]; projects: string[] };
  powerups: { visible: boolean; intro: { eyebrow: string; title: string[]; lead: string }; items: PowerUp[] };
  testimonials: { visible: boolean; intro: { eyebrow: string; title: string[] } };
  contact: { eyebrow: string; title: string[]; support: string; cta: string };
  footer: { title: [string, string]; credit: string; works: Array<{ slug: string; kind: string }> };
  nav: { items: NavItem[]; footer: NavItem[] };
  /** The order of the sections between the Wall of Fame and the finale. */
  layout: { order: Array<'journey' | 'powerups' | 'testimonials'> };
}

export interface SettingsDocs {
  contact: {
    owner: string;
    email: string;
    emailDraft: { subject: string; body: string };
    calendlyUrl: string;
    socials: Array<{ label: string; href: string; visible?: boolean }>;
    availability: { status: string; line: string } | null;
  };
  site: {
    title: string;
    description: string;
    ogImage?: string;
    favicon?: string;
    themeColor: string;
    /** Play the loading screen on a first visit. */
    preloader: boolean;
  };
  buttons: {
    letsConnect: string;
    viewCaseStudy: string;
    viewLiveSite: string;
    startProject: string;
    playNext: string;
    backToPortfolio: string;
  };
}

export type SectionKey = keyof SectionDocs;
export type SettingsKey = keyof SettingsDocs;

/** An entry as the public site receives it. */
export interface PublicEntry {
  type: EntryType;
  key: string;
  sort: number;
  data: unknown;
  project_key: string | null;
}
