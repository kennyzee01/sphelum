import { img, photo, type CaseStudy } from './types';

/*
  Newcly: from Aurel/web/src/content/studio/newcly.ts (the Newcly Behance presentation). The post
  has no written story, so the page describes what the pages show. Flags kept from the record:
  the FAQ carries questions copied from AG Luxury, so it is not shown; the statistics, client
  logos and testimonial are placeholder page content and are not repeated; the display typeface
  is not named in the source, so no type specimen is shown; the purple is sampled.

  Art direction: lit in purple. A screen at night (Pexels, credited below) carries the real hero,
  and the home page scrolls through its window the way a visitor would read it.
*/

const s = 'newcly';
const slide = (name: string, h: number, alt: string) => img(s, name, 1600, h, [900, 1600], alt);
const mobile = (name: string, alt: string) => img(s, name, 758, 1591, [400, 758], alt, 'phone');

export const newcly: CaseStudy = {
  slug: s,
  name: 'Newcly',
  category: 'Website design',
  description: 'Newcly: a dark, fast-paced website for a studio that builds premium websites and brands at record speed. A website design case study.',
  theme: {
    paper: '#F3F1F8',
    ink: '#16131F',
    accent: '#7850D8',
    deep: '#111111',
    onDeep: '#E8E2F7',
    soft: '#E8E2F7',
    display: { family: 'Space Grotesk', weight: 700, tracking: '-0.05em' },
    fonts: 'Space+Grotesk:wght@500;700',
  },
  hero: {
    layout: 'photo',
    title: 'Speed meets *perfection.*',
    lead: 'A website for Newcly, a studio that builds premium websites and brands at record speed, from the home page to case studies and contact.',
    image: photo(s, 'px-night', 2600, 1907, [800, 1400, 2000, 2600], 'A man in a dark room lit purple and blue, looking at a monitor.'),
    focus: '40% 50%',
    layers: [{ image: img(s, 'ui-hero', 926, 650, [463, 926], 'The Newcly hero: a purple arc over “Speed Meets Perfection in Every Project We Deliver”, with Book a Call and See Our Work.'), x: 62, y: 14, w: 30, mx: 8, my: 10, mw: 84, speed: 0.7 }],
    facts: [
      ['Role', 'Website design'],
      ['Platforms', 'Desktop and mobile'],
      ['Pages', 'Home, case studies, contact'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'Projects done in days. *Impact felt for years.*',
          text: 'Newcly’s promise is speed without compromise: zero glitches, zero delays. The website carries that energy in a dark, purple-lit design.',
        },
        {
          kind: 'page',
          label: 'The home page',
          title: 'Why teams *choose Newcly.*',
          text: 'The home page opens on a glowing purple arc and the headline, then explains why teams choose Newcly (fast delivery, zero mistakes, a full-stack team, built to launch) around a central Newcly node, with purple “Newcly technology” tape crossing the page between sections.',
          image: img(s, 'home-page', 1226, 2046, [900, 1226], 'The Newcly home page: a purple arc over “Speed Meets Perfection in Every Project We Deliver”, Book a Call and See Our Work, then “Why Teams Choose Us” with four linked qualities around the Newcly name.'),
        },
        {
          kind: 'feature',
          flip: true,
          image: photo(s, 'photo-typing', 1600, 2400, [900, 1600], 'The Newcly home page on a laptop, hands on the keyboard.'),
          title: 'Speed, *on the screen.*',
          text: 'From there the page moves through services, achievements, a case-study carousel, testimonials and a contact form. A case studies page groups the work by brand design, UI/UX design and development.',
        },
      ],
    },
    {
      label: 'The pages',
      blocks: [
        {
          kind: 'opener',
          label: 'The pages',
          title: 'Dark, fast *and purple-lit.*',
          text: 'Case studies in a tilted carousel, a world map of achievements, “Time’s Ticking. We Don’t Waste It.” with testimonials, and what the studio brings to the table.',
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            slide('cases', 1497, 'Explore case studies: a carousel of tilted cards with a legal-services website, FitBloom, in front, and View Case Study.'),
            slide('achievements', 1403, 'World Achievements: a world map with headline statistics and Book a call.'),
            slide('services', 1707, 'What We Bring to the Table: Branding People Remember, Web & App But Way Faster, Marketing That Moves People and Code That’s Launch-Ready, linked to a central Newcly node.'),
            slide('ticking', 2218, '“Time’s Ticking. We Don’t Waste It.” beside an hourglass, between bands of purple “Newcly technology” tape, above a testimonials carousel.'),
          ],
          captions: ['Case studies.', 'Achievements.', 'Services.', 'Time’s Ticking, with testimonials.'],
        },
        {
          kind: 'prose',
          title: 'The same pace, *on a phone.*',
          body: [
            'Every page has a mobile version. The home page keeps its arc, headline and both calls to action, and the case studies page opens with “Projects Done in Days. Impact Felt for Years.” above the case-study carousel.',
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [
            mobile('mobile-home', 'The mobile home page: the purple arc, “Speed Meets Perfection in Every Project We Deliver”, Book a Call and See our works, and the start of Why Teams Choose Us.'),
            mobile('mobile-cases', 'The mobile case studies page: “Projects Done in Days. Impact Felt for Years.”, Book a Call, the purple arc and Explore case studies.'),
          ],
          caption: 'Stacked, not cut down.',
        },
      ],
    },
    {
      label: 'Visual language',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Visual language',
          title: 'Near-black, *lit in purple.*',
          text: 'A near-black page, one electric purple for the arc, the tape and highlights, and white for actions and cards.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Newcly purple', hex: '#7850D8', role: 'The arc, tape bands and highlights' },
            { name: 'Near-black', hex: '#111111', role: 'Page background' },
            { name: 'White', hex: '#FFFFFF', role: 'Buttons, cards and forms' },
          ],
          note: 'The purple is sampled from the designs. The display typeface isn’t named in the source, so no specimen is shown.',
        },
        {
          kind: 'video',
          slot: 'newcly/site',
        },
      ],
    },
  ],
  closing: 'No redos. No lag. Just results: a website that carries Newcly’s promise of speed without compromise.',
  credits: [
    { what: 'A screen in a purple-lit room (opening)', source: 'Maurício Mascaro, Pexels photo 6497923', url: 'https://www.pexels.com/photo/6497923/', licence: 'Pexels licence' },
    { what: 'The home page on a laptop', source: 'A Pexels photo with the Newcly page mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
