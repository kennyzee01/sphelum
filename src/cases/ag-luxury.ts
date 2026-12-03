import { img, photo, type CaseStudy } from './types';

/*
  AG Luxury: from Aurel/web/src/content/studio/ag-luxury.ts (the AG Luxury Figma and Behance
  presentations). Flags kept from the record: the typography slide spells Montserrat wrongly
  (corrected); Butler is not on Google Fonts, so its specimen falls back to a serif; the figures
  on the page (client satisfaction, star ratings, units delivered) are page content, not
  verified results, and are not repeated.

  Art direction: quiet rooms. The record's own opening (the site on a laptop in a living room),
  then contemporary interiors and planted balconies (Pexels, credited below), with the homepage
  scrolled top to foot inside its window.
*/

const s = 'ag-luxury';
const shot = (name: string, w: number, h: number, widths: number[], alt: string) => img(s, name, w, h, widths, alt, 'browser');
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const hero = shot('hero', 1600, 1090, [900, 1600], 'The AG Luxury hero: “Live Where Luxury Feels Like Home”, with Schedule a tour, beside an arched photo of a modern apartment block with planted balconies.');

export const agLuxury: CaseStudy = {
  slug: s,
  name: 'AG Luxury',
  category: 'Website design',
  description: 'AG Luxury: a landing page for a luxury real estate brand that reflects sophistication, exclusivity and timeless elegance while staying easy to navigate. A website design case study.',
  theme: {
    paper: '#F1F0ED',
    ink: '#1C1C1C',
    accent: '#690011',
    deep: '#1C1C1C',
    onDeep: '#DFDEDA',
    soft: '#DFDEDA',
    display: { family: 'Bodoni Moda', weight: 500, italic: true, tracking: '-0.02em' },
    fonts: 'Bodoni+Moda:ital,opsz,wght@0,6..96,500;1,6..96,500',
  },
  hero: {
    layout: 'photo',
    title: 'Designed *for royalty.*',
    lead: 'A landing page for AG Luxury, a luxury real estate brand, with its mobile version.',
    image: photo(s, 'photo-home', 2000, 1333, [900, 1600, 2000], 'The AG Luxury home page on a laptop on a coffee table in a living room.'),
    focus: '55% 50%',
    facts: [
      ['Project type', 'Landing page'],
      ['Role', 'Web design, UI/UX'],
      ['Year', '2025'],
      ['Platforms', 'Desktop and mobile'],
    ],
  },
  chapters: [
    {
      label: 'The brief',
      blocks: [
        {
          kind: 'opener',
          label: 'About the project',
          title: 'Not just walls and roofs. *The memories created within.*',
          text: 'Your dream home is not just about walls and roofs. It’s about the quiet mornings, the laughter shared and the timeless memories created within. The AG Luxury website had to feel that way.',
        },
        {
          kind: 'prose',
          title: 'Sophistication, exclusivity, *easy to navigate.*',
          body: [
            'The task: a website for AG Luxury that reflects sophistication, exclusivity and timeless elegance while remaining easy to navigate.',
            'The result: a sense of luxury, clarity and premium appeal, built through colour, typography, spacing and layout, micro-details, minimal navigation and imagery.',
          ],
        },
        {
          kind: 'scene',
          photo: px('px-living', 1708, 'A contemporary living room with a grey sofa, a dining table and pendant lights against a deep green wall.'),
          focus: '40% 50%',
          layers: [{ image: img(s, 'ui-hero', 1600, 1090, [800, 1600], hero.alt), x: 52, y: 10, w: 42, mx: 6, my: 52, mw: 88, speed: 0.6 }],
          caption: 'The hero, in the kind of room it sells.',
        },
      ],
    },
    {
      label: 'Homepage',
      ground: 'deep',
      blocks: [
        {
          kind: 'page',
          label: 'Homepage',
          title: 'Designed for life, *built for luxury.*',
          text: 'The homepage moves from the dark hero to the brand story, then a full gallery of interiors on deep burgundy, a carousel of world-class facilities, and the footer.',
          image: img(s, 'homepage', 1200, 4325, [700, 1200], 'The full AG Luxury homepage: the dark hero, the “Designed for life, built for luxury” story section, a burgundy gallery of interiors, a living-room image and the footer.'),
          caption: 'The homepage, top to bottom.',
        },
        {
          kind: 'feature',
          flip: true,
          image: px('px-balcony', 3250, 'Flowers and trailing plants on the balconies of an apartment block.'),
          title: 'Live where luxury *feels like home.*',
          text: 'Each page opens with the same hero structure: an eyebrow, a serif headline, one action and an arched image.',
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            hero,
            shot('apartments', 1600, 1090, [900, 1600], 'The apartments hero: “Discover Your Ideal Space” with Download brochure, beside an arched photo of a stone bathroom.'),
            shot('festus', 1200, 817, [700, 1200], 'A completed-project hero, Festus Court: “Where Dreams Were Built and Delivered”, with Schedule a tour and an arched interior photo.'),
            shot('rosa', 1200, 817, [700, 1200], 'An ongoing-project hero, AG Rosa: “Modern living redefined in the heart of the city”, with Schedule a tour.'),
            shot('facilities', 1600, 1132, [900, 1600], 'World-Class Facilities: a carousel of cards for the fitness centre, coworking space, restaurant and swimming pool, with arrows and dots.'),
          ],
          captions: ['Home.', 'Apartments.', 'Festus Court, completed.', 'AG Rosa, ongoing.', 'World-Class Facilities.'],
        },
      ],
    },
    {
      label: 'Guidelines',
      blocks: [
        {
          kind: 'feature',
          image: img(s, 'grid', 1600, 1411, [900, 1600], 'The hero with its grid overlaid: guide lines marking 100px side margins and 32px and 116px spacing in the navigation.'),
          label: 'Guidelines',
          title: 'Built *on a grid.*',
          text: 'The layout sits on a consistent grid with 100px side margins, marked here on the hero, with 32px and 116px spacing in the navigation.',
        },
        {
          kind: 'prose',
          title: 'Luxury, *in the hand.*',
          body: ['The mobile version keeps the same structure and tone. The hero stacks the headline above Schedule a tour and the building, and project pages such as AG Rosa follow the same pattern, with their key details beneath the action.'],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [
            img(s, 'mobile-home', 800, 2327, [400, 800], 'The mobile home page: the AG Luxury logo and menu, “Live Where Luxury Feels Like Home”, Schedule a tour, and the apartment building.'),
            img(s, 'mobile-rosa', 800, 2327, [400, 800], 'The mobile AG Rosa page: “Modern living redefined in the heart of the city”, Schedule a tour, prime location and effortless living, and an interior photo.'),
          ],
          caption: 'The home page and AG Rosa on a phone.',
        },
        {
          kind: 'bleed',
          image: px('px-interior', 1736, 'A bright living room with a brown leather sofa, marble floors and a chandelier.'),
        },
      ],
    },
    {
      label: 'Identity',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'Typography and colour',
          title: 'Timeless luxury, *modern clarity.*',
          text: 'Butler conveys sophistication and timeless luxury, while Montserrat adds modern clarity. Butler Light sets the main headings and hero titles; Montserrat, in light and semibold, sets body text, subheadings, captions and the navigation.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Deep Burgundy', hex: '#690011', role: 'Brand accent and feature sections' },
            { name: 'Warm Taupe', hex: '#A58465', role: 'Warm detail' },
            { name: 'Light Stone', hex: '#DFDEDA', role: 'Light sections and navigation' },
            { name: 'Rich Black', hex: '#1C1C1C', role: 'Heroes and footer' },
          ],
          type: { family: 'Butler', text: 'Light, for main headings, hero titles and titles, paired with Montserrat for everything else. Butler isn’t on Google Fonts, so the specimen here falls back to a serif.' },
        },
        {
          kind: 'video',
          slot: 'ag-luxury/site',
          still: img(s, 'phone-render', 1500, 1125, [900, 1500], 'The AG Luxury mobile hero on an iPhone, half-buried in dark sand.'),
          stillCaption: 'The mobile hero.',
        },
      ],
    },
  ],
  closing: 'A website for AG Luxury that carries sophistication, exclusivity and timeless elegance, and stays easy to navigate: where luxury feels like home.',
  credits: [
    { what: 'The home page on a laptop in a living room (opening)', source: 'A Pexels photo with the AG Luxury page mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
    { what: 'A living room with a green wall', source: 'Max Vakhtbovych, Pexels photo 6585598', url: 'https://www.pexels.com/photo/6585598/', licence: 'Pexels licence' },
    { what: 'Planted balconies', source: 'Marcus Lenk, Pexels photo 18587805', url: 'https://www.pexels.com/photo/18587805/', licence: 'Pexels licence' },
    { what: 'A living room with a chandelier', source: 'Max Vakhtbovych, Pexels photo 8135492', url: 'https://www.pexels.com/photo/8135492/', licence: 'Pexels licence' },
  ],
};
