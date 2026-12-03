/**
 * The site's bundled content as CMS entries: what scripts/cms-seed.ts copies into a new CMS, so the
 * CMS starts with exactly what the site shows today. Read before anything is applied.
 */

import { caseLoaders } from '../cases/index';
import { casePages, liveSites } from '../cases/links';
import { CALENDLY_URL } from '../connect/content';
import { featuredProjects, projects } from '../content/projects';
import { caseStudies, journeyIntro } from '../journey/content';
import { powerUps, powerUpsIntro } from '../powerups/content';
import { availability, email, emailDraft, navigation, owner, sections, socials } from '../site/contact';
import { testimonials, testimonialsIntro } from '../testimonials/content';
import { closing, metrics, wallFilms } from '../wall/content';
import { copy } from './copy';
import type { CaseDoc, EntryType, ProjectDoc, SectionDocs, SettingsDocs, TestimonialDoc } from './docs';

export interface SeedEntry {
  type: EntryType;
  key: string;
  sort: number;
  data: unknown;
  /** A case study's project. */
  project?: string;
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export async function bundledEntries(): Promise<SeedEntry[]> {
  const out: SeedEntry[] = [];

  projects.forEach((p, i) => {
    const level = caseStudies.find((c) => c.slug === p.slug);
    const doc: ProjectDoc = {
      name: p.name,
      category: p.category,
      ...(p.year ? { year: p.year } : {}),
      summary: p.summary,
      role: p.role,
      ...(p.responsibilities ? { responsibilities: p.responsibilities } : {}),
      tools: p.tools,
      ...(level?.platform ? { platform: level.platform } : {}),
      accent: p.accent,
      thumbnail: { src: p.preview.src ?? '', alt: p.preview.alt },
      ...(liveSites[p.slug] ? { liveUrl: liveSites[p.slug] } : {}),
      ...(level ? { level: { tagline: level.tagline, intro: level.intro, image: level.image, accent: level.accent } } : {}),
    };
    out.push({ type: 'project', key: p.slug, sort: i, data: doc });
  });

  for (const [i, slug] of casePages.entries()) {
    const study = await caseLoaders[slug]();
    const doc: CaseDoc = { ...clone(study) };
    out.push({ type: 'case', key: slug, sort: i, data: doc, project: slug });
  }

  testimonials.forEach((t, i) => {
    const { id, ...rest } = t;
    out.push({ type: 'testimonial', key: id, sort: i, data: { ...rest, visible: true } satisfies TestimonialDoc });
  });

  const section = <K extends keyof SectionDocs>(key: K, data: SectionDocs[K], sort: number) =>
    out.push({ type: 'section', key, sort, data: clone(data) });
  section('hero', { headline: copy.hero.headline, projects: featuredProjects.map((p) => p.slug) }, 0);
  section('wall', { title: copy.wall.title, films: wallFilms, metrics, closing }, 1);
  section('journey', { visible: true, title: journeyIntro.title, projects: caseStudies.map((c) => c.slug) }, 2);
  section('powerups', { visible: true, intro: powerUpsIntro, items: powerUps }, 3);
  section('testimonials', { visible: true, intro: testimonialsIntro }, 4);
  section('contact', copy.contact, 5);
  section('footer', copy.footer, 6);
  section('nav', {
    items: sections.map((s) => ({ ...s, visible: true })),
    footer: navigation.map((s) => ({ ...s, visible: true })),
  }, 7);
  section('layout', { order: copy.order }, 8);

  const settings = <K extends keyof SettingsDocs>(key: K, data: SettingsDocs[K], sort: number) =>
    out.push({ type: 'settings', key, sort, data: clone(data) });
  settings('contact', {
    owner,
    email,
    emailDraft,
    calendlyUrl: CALENDLY_URL,
    socials: socials.map((s) => ({ ...s, visible: true })),
    availability,
  }, 0);
  settings('site', copy.site, 1);
  settings('buttons', copy.buttons, 2);

  return out;
}
