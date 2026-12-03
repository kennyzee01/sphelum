import { img, photo, type CaseStudy } from './types';

/*
  Dreamfund: from Aurel/web/src/content/studio/dreamfund.ts (the live site, its project folder
  and the session that built it). Flags kept from the record: the school, people, payments and
  figures in the dashboard and the parent app (Greenfield Heights College, Mrs Bello, Funmi,
  ₦112,940,500 collected…) are sample data written for the site. The testimonials, crests,
  "200+ schools" and partner logos are page content, not verified facts, and are not repeated.
  There is no research or outcome data.

  Art direction: two audiences, two grounds. Schools get Dreamfund blue and a school morning
  (Pexels, credited below) carrying pieces of the real dashboard; parents get a home and the
  parent app. The refinement is shown as the record shows it: the first trust section beside
  the live one.
*/

const s = 'dreamfund';
const shot = (name: string, w: number, h: number, widths: number[], alt: string) => img(s, name, w, h, widths, alt, 'browser');
const wide = (name: string, h: number, alt: string) => shot(name, 1600, h, [900, 1600], alt);
const phone = (name: string, alt: string) => img(s, name, 780, 1688, [400, 780], alt, 'phone');
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const UI = {
  collected: img(s, 'ui-collected', 524, 218, [262, 524], 'The Collected so far card from the schools dashboard: ₦112,940,500, 76% of expected fees received, up ₦6.2m this week (sample data).'),
  weekly: img(s, 'ui-weekly', 902, 512, [451, 902], 'The weekly collections chart from the schools dashboard, twelve weeks since resumption with this week highlighted (sample data).'),
};

export const dreamfund: CaseStudy = {
  slug: s,
  name: 'Dreamfund',
  category: 'Website design and development',
  description: 'Dreamfund: the landing page for a school-fee platform that helps schools manage fees and gives parents flexible payments, savings and micro-loans, taken from a Figma design to a live website.',
  theme: {
    paper: '#F7FAFF',
    ink: '#161227',
    accent: '#185BB6',
    deep: '#051121',
    onDeep: '#EEF4FD',
    soft: '#EEF4FD',
    display: { family: 'Montserrat', weight: 700, tracking: '-0.045em' },
    fonts: 'Montserrat:ital,wght@0,600;0,700;1,700',
  },
  hero: {
    layout: 'stage',
    title: 'Making education possible, *one payment at a time.*',
    lead: 'The landing page for Dreamfund, a school-fee platform, from Figma design to live website.',
    image: shot('live-home', 2400, 1500, [900, 1600, 2400], 'The Dreamfund home page, live: “Making Education Possible, One Payment at a Time.”, Get started and How it works, a photo collage with two payment notifications, and the schools it is trusted by.'),
    facts: [
      ['Role', 'Web design, UI design, front-end development'],
      ['Platform', 'Web, desktop, tablet and mobile'],
      ['Audiences', 'Schools and parents'],
      ['Year', '2026'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'Two audiences, *one page.*',
          text: 'Dreamfund helps schools manage fees and gives parents flexible ways to pay, with savings and micro-loans. The site introduces it to both and shows each the product they would use.',
        },
        {
          kind: 'prose',
          title: 'Without turning into *two websites.*',
          body: [
            'Schools get tools to manage wallets, track fees, generate reports and pay staff. Parents get flexible payments, micro-loans, reminders and instant invoices. The page has to speak to both without splitting in two.',
            'It started as a design in Figma. This project took it to a live website, built in code with Dreamfund’s own product interfaces, then through a full design review that made the page quieter, tighter and more consistent before launch.',
          ],
          facts: [
            ['Built with', 'React, TypeScript and Vite, with plain CSS'],
            ['Sections', 'Hero, why Dreamfund, for schools, for parents, testimonials, financial partners, FAQs, app download, footer'],
          ],
        },
        {
          kind: 'statement',
          text: 'Financial peace of mind, *for schools and families.*',
          note: 'Before the page splits by audience, one section sets out what both sides get: payments made clear and reliable, fast and secure, and loans so children can keep learning. The rest of the page has to back that up with product.',
        },
      ],
    },
    {
      label: 'For schools',
      ground: 'accent',
      blocks: [
        {
          kind: 'scene',
          label: 'For schools',
          title: 'Fees and salaries, *in one place.*',
          text: 'The For schools section shows a school its own fee collection, as a dashboard built in HTML, CSS and SVG with its own layout and hierarchy.',
          photo: px('px-gate', 1736, 'Three secondary school students and their teacher standing together at the entrance of a school.'),
          focus: '45% 50%',
          layers: [
            { image: UI.weekly, x: 58, y: 50, w: 38, mx: 6, my: 58, mw: 88, speed: 0.6 },
            { image: UI.collected, x: 62, y: 14, w: 26, mx: 30, my: 6, mw: 64, speed: 1 },
          ],
          caption: 'Pieces of the schools dashboard over a school morning. The school, names and figures in the dashboard are sample data.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Tabs, not a sidebar', text: 'A top bar with the school, search and the bursar, and tabs for overview, fee collection, students, payroll, reports and settings.' },
            { title: 'Three numbers first', text: 'Expected, collected and outstanding for the term. Collected is the one blue card, with its share of expected fees as a bar.' },
            { title: 'Where the money is', text: 'Weekly collections since resumption, collection by class, and recent payments with class, fee item, method and status.' },
            { title: 'Data that reads true', text: 'A fictional school in First Term 2026/27: Nigerian fee items, naira amounts, and admission numbers that match each student’s year.' },
          ],
        },
        {
          kind: 'page',
          image: wide('dashboard', 1471, 'The Dreamfund schools dashboard for Greenfield Heights College: “Good morning, Mrs Bello”, three totals, a weekly collections chart, collection by class, and recent payments with their status.'),
          caption: 'The schools dashboard, built in code. The school, names and figures are sample data.',
        },
      ],
    },
    {
      label: 'For parents',
      blocks: [
        {
          kind: 'feature',
          image: px('px-parent', 1734, 'A mother at home holding her phone, her daughter leaning in beside her.'),
          label: 'For parents',
          title: 'The app, *in hand.*',
          text: 'For parents, the page puts the Dreamfund parent app in a hand: a wallet, recent fees and receipts, laid over the photo in its own 678 × 748 pixel grid so they stay aligned with the phone at every size.',
        },
        {
          kind: 'annotated',
          image: img(s, 'parent-app', 1120, 1238, [600, 1120], 'The For parents visual: a hand holding a phone showing the Dreamfund parent app, “Hello, Funmi”, with floating cards for a wallet balance, a completed First Term tuition payment, and a payment-successful notification for an examination fee.'),
          marks: [
            { title: 'The wallet', text: 'Funmi’s balance with a Pay fees action, and a chip for each child: Tolu in JSS 2 and Tobi in SS 1.', x: 86, y: 21 },
            { title: 'A completed payment', text: 'First Term tuition for Tolu, paid on 8 September 2026.', x: 76, y: 40 },
            { title: 'The receipt arrives', text: 'An examination fee confirmed by the school, with the time and a receipt number.', x: 86, y: 61 },
            { title: 'Everyday fees', text: 'School bus, learning materials and a PTA levy in recent payments, and the Second Term due date.', x: 70, y: 84 },
          ],
          caption: 'The parent app. Names, amounts and dates are sample data.',
        },
        {
          kind: 'feature',
          flip: true,
          image: photo(s, 'photo-fees', 1600, 2000, [900, 1600], 'The Dreamfund dashboard on a phone lying beside a calculator.'),
          title: 'The same product, *drawn for the phone.*',
          text: 'The dashboard was drawn for the phone too, with salaries to disburse and the week’s collections.',
        },
      ],
    },
    {
      label: 'Refinement',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'Refinement',
          title: 'Quieter, *and more precise.*',
          text: 'The first build matched the Figma file to within a few pixels. A review of the running site found it felt busy rather than considered, so the page was recomposed around one design system. It came out about a thousand pixels shorter, with nothing removed.',
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            shot('trust', 1132, 660, [700, 1132], 'The trust section from the first design: three floating shadowed cards.'),
            wide('why', 671, 'Why Dreamfund, live: the heading and introduction beside one panel of three reasons in columns.'),
          ],
          captions: ['Before: the first design’s trust section, three floating cards.', 'After: one panel in three columns, live.'],
        },
        {
          kind: 'points',
          items: [
            { title: 'A restrained type scale', text: 'The hero headline went from 64 to 48px and section headings to 34px, stepping down at tablet and phone widths. Headings moved to sentence case.' },
            { title: 'Fewer boxes', text: 'Three floating cards became one panel. Feature cards became a list with dividers, and the FAQ a divided list beside its heading.' },
            { title: 'One blue moment', text: 'The school logos moved to a quiet white strip and the partners section went light, so For schools is the only full-blue section.' },
            { title: 'Decoration out', text: 'Sparkles, blurred blobs, blue photo borders and rule lines were removed. A small label above each heading and consistent spacing do that work now.' },
          ],
        },
        {
          kind: 'prose',
          title: 'Recomposed, *not shrunk.*',
          body: [
            'Type steps down at set widths, from a 48px headline on desktop to 42 on tablet and 34 on phones. Panels and lists stack, and the product visuals change how they sit on the page, not just their size.',
            'Scaled to fit a phone, the dashboard would be about a third of its size and unreadable, so on phones it is shown larger and runs off the right edge, keeping the totals and the chart legible.',
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [
            phone('phone-hero', 'The Dreamfund hero on a phone: the headline, Get started and How it works, and the photo collage with two payment notifications.'),
            phone('phone-dashboard', 'For schools on a phone: the dashboard shown large and cropped at the right edge, its totals and weekly chart readable.'),
            phone('phone-parents', 'The For parents visual on a phone, with the app screen and floating cards aligned over the photo.'),
            phone('phone-why', 'Why Dreamfund on a phone: the reasons stacked in one panel.'),
            phone('phone-faq', 'The FAQ on a phone, as a divided list.'),
          ],
          caption: 'The page on a phone.',
        },
      ],
    },
    {
      label: 'The build',
      blocks: [
        {
          kind: 'opener',
          label: 'Development',
          title: 'Built to *stay editable.*',
          text: 'A single-page React and TypeScript app built with Vite, styled with plain CSS from one set of design tokens. Fonts are self-hosted, it needs no keys, and it is deployed on Vercel.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Product visuals as code', text: 'The dashboard and the phone screen are HTML, CSS and SVG. Their data sits in constants at the top of each file, so changing a figure takes one line.' },
            { title: 'Artboards that scale', text: 'A small hook measures each visual’s container and scales its fixed-size artboard, so the dashboard, phone and hero collage keep their proportions.' },
            { title: 'Light images', text: 'The site’s images were converted to WebP, from about 19 MB to about 400 KB.' },
            { title: 'Checked before launch', text: 'Links, the mobile menu, the FAQ, the testimonial carousel and newsletter validation were tested at three widths, with no console errors in the production build.' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            wide('for-schools', 1127, 'For schools on Dreamfund blue: four features with dividers and Get started, beside the dashboard in a glass frame running off the right edge.'),
            wide('for-parents', 911, 'For parents: the hand-held phone beside four features with dividers and Download app.'),
            wide('testimonials', 644, 'Real stories from people like you: three white quote cards with arrows and small dots.'),
            wide('faq', 539, 'What you need to know: the heading and a Contact our team link beside a divided list of six questions.'),
            wide('download-footer', 780, 'The app download panel above the navy footer with quick links, social links and a newsletter sign-up.'),
          ],
          captions: ['For schools.', 'For parents.', 'Testimonials.', 'FAQs.', 'Download and footer.'],
        },
        {
          kind: 'live',
          text: 'The landing page is live, every section above included, on Vercel.',
        },
        {
          kind: 'bleed',
          image: photo(s, 'photo-cafe', 2000, 1333, [900, 1600, 2000], 'The Dreamfund landing page on a laptop on a cafe table.'),
          caption: 'The landing page, on a laptop.',
        },
        {
          kind: 'film',
          src: '/media/cases/dreamfund/dreamfund-film.mp4',
          srcSmall: '/media/cases/dreamfund/dreamfund-film-720.mp4',
          poster: '/media/cases/dreamfund/dreamfund-film-poster.webp',
          label: 'The Dreamfund promo film: the landing page and its product visuals.',
          duration: '0:34',
        },
      ],
    },
  ],
  closing: 'A landing page that tells schools and parents what Dreamfund does for each of them, shows each the product they would use, and is live to visit.',
  credits: [
    { what: 'Students and their teacher at a school entrance', source: 'AMARACHI DIMKPA, Pexels photo 12804469', url: 'https://www.pexels.com/photo/12804469/', licence: 'Pexels licence' },
    { what: 'A mother and daughter with a phone', source: 'Kampus Production, Pexels photo 6297602', url: 'https://www.pexels.com/photo/6297602/', licence: 'Pexels licence' },
    { what: 'The phone beside a calculator, and the laptop on a cafe table', source: 'Pexels photos, with the Dreamfund screens mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
