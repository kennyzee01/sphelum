/**
 * Published CMS content → the site. Runs once, before the first render (src/main.tsx), and replaces
 * the bundled content in place: the components keep importing the same modules and see the CMS's
 * values. Anything the CMS doesn't have yet keeps its bundled value, so a half-filled CMS can't
 * blank the site.
 */

import { hasCasePage, projectHref, setCaseIndex, type CaseCard } from '../cases/links';
import { setCalendlyUrl } from '../connect/content';
import { setProjects, type Project } from '../content/projects';
import { caseStudies, journeyIntro, type CaseStudy as Level } from '../journey/content';
import { powerUps, powerUpsIntro } from '../powerups/content';
import { navigation, sections, setContact, socials, emailDraft } from '../site/contact';
import { testimonials, testimonialsIntro, type Testimonial } from '../testimonials/content';
import { closing, metrics, wallFilms } from '../wall/content';
import { copy } from './copy';
import type { PublicEntry, ProjectDoc, SectionDocs, SectionKey, SettingsDocs, SettingsKey, TestimonialDoc } from './docs';

const replace = <T>(list: T[], next: T[]) => void list.splice(0, list.length, ...next);

export function applyEntries(entries: PublicEntry[], cases: CaseCard[]) {
  const of = (type: PublicEntry['type']) => entries.filter((e) => e.type === type).sort((a, b) => a.sort - b.sort);
  const section = <K extends SectionKey>(k: K) => entries.find((e) => e.type === 'section' && e.key === k)?.data as SectionDocs[K] | undefined;
  const settings = <K extends SettingsKey>(k: K) => entries.find((e) => e.type === 'settings' && e.key === k)?.data as SettingsDocs[K] | undefined;

  // Case studies and live sites first: projects link to them.
  const projectEntries = of('project');
  const liveSites: Record<string, string> = {};
  for (const e of projectEntries) {
    const url = (e.data as ProjectDoc).liveUrl;
    if (url) liveSites[e.key] = url;
  }
  // Once the CMS has content, its published case studies are the whole list, even when it is empty:
  // a deleted case study must not come back from the bundle.
  setCaseIndex(entries.length ? cases : null, projectEntries.length ? liveSites : null);

  if (projectEntries.length) {
    const accents = ['red', 'blue', 'yellow', 'green', 'cyan'] as const;
    const list: Project[] = projectEntries.map((e, i) => {
      const d = e.data as ProjectDoc;
      return {
        slug: e.key,
        name: d.name,
        category: d.category,
        year: d.year,
        summary: d.summary,
        role: d.role,
        responsibilities: d.responsibilities,
        tools: d.tools ?? [],
        preview: { src: d.thumbnail?.src || undefined, alt: d.thumbnail?.alt ?? '' },
        accent: d.accent ?? accents[i % accents.length],
      };
    });
    const hero = section('hero');
    setProjects(
      list.map((p) => ({ ...p, href: projectHref(p.slug) })),
      hero?.projects ?? list.slice(0, 5).map((p) => p.slug),
    );

    // The journey's levels: projects with a level, in the journey's order.
    const journey = section('journey');
    const levels: Level[] = [];
    for (const slug of journey?.projects ?? []) {
      const e = projectEntries.find((p) => p.key === slug);
      const d = e?.data as ProjectDoc | undefined;
      if (!d?.level) continue;
      const href = projectHref(slug);
      // A level is a case study: without one (deleted, unpublished) it waits off the page.
      if (!href) continue;
      levels.push({
        slug,
        name: d.name,
        category: d.category,
        tagline: d.level.tagline,
        intro: d.level.intro,
        role: d.responsibilities ?? d.role,
        platform: d.platform,
        year: d.year,
        image: d.level.image,
        accent: d.level.accent,
        href,
        placeholder: false,
      });
    }
    if (journey) {
      replace(caseStudies, levels);
      journeyIntro.title = journey.title;
    }
    journeyIntro.eyebrow = `${caseStudies.length} levels · ${caseStudies.length} case studies`;
  }

  const wall = section('wall');
  if (wall) {
    copy.wall.title = wall.title;
    replace(wallFilms, wall.films);
    // A figure left empty in the CMS is a placeholder: hidden on the site.
    replace(metrics, wall.metrics.map((m) => ({ ...m, figure: m.figure || null })));
    Object.assign(closing, wall.closing);
  }
  const journey = section('journey');
  if (journey) copy.visible.journey = journey.visible;
  // With no case study left to show, Selected work (and its nav link) steps aside.
  if (!caseStudies.length) copy.visible.journey = false;

  const pu = section('powerups');
  if (pu) {
    copy.visible.powerups = pu.visible;
    Object.assign(powerUpsIntro, pu.intro);
    replace(powerUps, pu.items);
  }

  const ts = section('testimonials');
  if (ts) {
    copy.visible.testimonials = ts.visible;
    Object.assign(testimonialsIntro, ts.intro);
  }
  const testimonialEntries = of('testimonial');
  if (testimonialEntries.length) {
    replace(
      testimonials,
      testimonialEntries
        .filter((e) => (e.data as TestimonialDoc).visible !== false)
        .map((e) => {
          const { visible: _, ...t } = e.data as TestimonialDoc;
          return { id: e.key, ...t } as Testimonial;
        }),
    );
  }

  const hero = section('hero');
  if (hero) copy.hero.headline = hero.headline;
  const contact = section('contact');
  if (contact) Object.assign(copy.contact, contact);
  const footer = section('footer');
  if (footer) Object.assign(copy.footer, footer);
  const layout = section('layout');
  if (layout) copy.order = layout.order;

  const nav = section('nav');
  if (nav) {
    // Links to a hidden section are left out with it.
    const hidden: Record<string, boolean> = {
      'journey-title': !copy.visible.journey,
      'powerups-title': !copy.visible.powerups,
      'testimonials-title': !copy.visible.testimonials,
    };
    // So are links to a case study that isn't published.
    const deadCase = (t: string) => /^\/work\/[^/?#]+\/?$/.test(t) && !hasCasePage(t.split('/')[2]);
    const shown = (n: { visible: boolean; target: string }) => n.visible && !hidden[n.target] && !deadCase(n.target);
    replace(sections, nav.items.filter(shown).map(({ label, target, external }) => ({ label, target, external })));
    replace(navigation, nav.footer.filter(shown).map(({ label, target, external }) => ({ label, target, external })));
  }

  const c = settings('contact');
  if (c) {
    setContact({ email: c.email, owner: c.owner, availability: c.availability });
    Object.assign(emailDraft, c.emailDraft);
    replace(socials, c.socials.filter((s) => s.visible !== false).map(({ label, href }) => ({ label, href })));
    if (c.calendlyUrl) setCalendlyUrl(c.calendlyUrl);
  }
  const site = settings('site');
  if (site) Object.assign(copy.site, site);
  const buttons = settings('buttons');
  if (buttons) Object.assign(copy.buttons, buttons);
}

/** The site's title, description and colours from the settings, set on the document. */
export function applyDocument() {
  const { title, description, themeColor, favicon, ogImage } = copy.site;
  document.title = title;
  const meta = (name: string, attr: 'name' | 'property' = 'name') => {
    let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.append(el);
    }
    return el;
  };
  meta('description').content = description;
  meta('theme-color').content = themeColor;
  meta('og:title', 'property').content = title;
  meta('og:description', 'property').content = description;
  if (ogImage) meta('og:image', 'property').content = ogImage;
  if (favicon) {
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.append(link);
    }
    link.href = favicon;
  }
}
