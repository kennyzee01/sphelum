import { img, photo, type CaseStudy } from './types';

/*
  Nexora: from Aurel/web/src/content/studio/nexora.ts (the live site, its README and
  DESIGN-SYSTEM.md, the film's README and the session that built them). Flags kept from the
  record: Nexora is a product concept; its own footer says "Figures shown are illustrative", so
  the dashboard numbers are sample data and are not repeated. There are no users, metrics or
  research; the page describes the work.

  Art direction: monochrome, and drawn. The illustrations do the explaining, so the page is built
  from them and from frames of the film; no stock photography stands in for that language. The
  one photograph is the record's own (the overview on a phone, mapped onto a Pexels photo).
*/

const s = 'nexora';
const shot = (name: string, h: number, alt: string) => img(s, name, 1600, h, [900, 1600], alt, 'browser');
const phone = (name: string, alt: string) => img(s, name, 780, 1688, [400, 780], alt, 'phone');
const still = (name: string, alt: string) => img(s, name, 1600, 900, [900, 1600], alt);

export const nexora: CaseStudy = {
  slug: s,
  name: 'Nexora',
  category: 'Website development',
  description: 'Nexora: a landing page and product film for a financial operations platform concept that brings payments, invoices and cash flow into one view, told through one isometric illustration system.',
  theme: {
    paper: '#FAFAFA',
    ink: '#0E0E0E',
    accent: '#737373',
    deep: '#0E0E0E',
    onDeep: '#FAFAFA',
    soft: '#ECECEC',
    display: { family: 'Inter Tight', weight: 500, tracking: '-0.05em' },
    fonts: 'Inter+Tight:ital,wght@0,500;0,600;1,500',
  },
  hero: {
    layout: 'stage',
    title: 'Know where your *money stands.*',
    lead: 'A landing page and a 24-second product film for Nexora, a financial operations platform concept, drawn and animated from one isometric illustration kit.',
    image: shot('hero', 1000, 'The Nexora hero: “Know where your money stands.”, with Explore NEXORA and See how it works, beside an isometric line drawing of a device showing a cash position, joined to a lane of payments, a lane of invoices with pins, and a weekly bar chart.'),
    facts: [
      ['Role', 'Web design, illustration, motion design, front-end development'],
      ['Platform', 'Web, desktop and mobile'],
      ['Deliverables', 'Landing page, product film'],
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
          title: 'Three streams, *one view.*',
          text: 'Payments, invoices and cash-flow information usually live in separate tools. Nexora brings them into one view, and the site explains how by following a single payment through the system.',
        },
        {
          kind: 'prose',
          title: 'Keep the design. *Make the drawings explain.*',
          body: [
            'Nexora is a concept for growing businesses that need a clearer picture of their money: payment activity as it arrives, invoices matched to the payments that settle them, and an outlook of what has been received and what is still expected.',
            'The project took the landing page from a finished design to a live website, then added a film. The brief was to keep the design exactly as drawn and make its isometric illustrations explain the product: parts that build, connect and change state as the visitor scrolls.',
          ],
          facts: [
            ['Audience', 'Finance and operations teams at growing businesses'],
            ['Built with', 'HTML, CSS and JavaScript, no frameworks or packages'],
          ],
        },
        {
          kind: 'feature',
          image: photo(s, 'photo-desk', 1600, 2400, [900, 1600], 'The Nexora overview on a phone held over a dark desk.'),
          label: 'On the phone',
          title: 'The overview, *in the hand.*',
          text: 'Received this month, outstanding and expected, cash inflow by week and what needs review: the same overview, composed for a phone.',
        },
      ],
    },
    {
      label: 'The film',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'The film',
          title: 'One payment, *one continuous shot.*',
          text: 'A 24-second loop built from the website’s own illustration kit. One ink coin is followed by an isometric camera that only pans and zooms, and the last frame matches the first, so the loop has no visible join.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: still('film-1-2s', 'Frame from the Nexora film: close on the bank platform, a stack of coins and one ink payment about to slide out onto a rail that ends in nothing.'), label: '0:01', title: 'A payment with nowhere to go.', text: 'Close on the bank: one ink coin slides out onto a rail that ends in nothing.', ground: '#0E0E0E', ink: '#FAFAFA' },
            { image: still('film-4-6s', 'Frame from the Nexora film: three separate platforms, a bank, invoicing and a spreadsheet, floating apart at different heights with rails that lead nowhere.'), label: '0:04', title: 'Three tools, apart.', text: 'The camera pulls back: a bank, invoicing and a spreadsheet float at different heights, joined by nothing.', ground: '#1A1A1A', ink: '#FAFAFA' },
            { image: still('film-8-6s', 'Frame from the Nexora film: the three tools gliding into formation as the Nexora view drops into place above them.'), label: '0:08', title: 'The system assembles.', text: 'The tools glide into formation and the Nexora view drops into place above them.', ground: '#2B2B2B', ink: '#FAFAFA' },
            { image: still('film-12-6s', 'Frame from the Nexora film: the payment docks at the invoicing platform, where pinned invoices stand beside a row of coins.'), label: '0:12', title: 'Matched.', text: 'At invoicing the payment docks, the match line draws and the pin fills.', ground: '#ECECEC', ink: '#0E0E0E' },
            { image: still('film-16-4s', 'Frame from the Nexora film: the payment lands on this week’s bar in the cash outlook, beside the Nexora view.'), label: '0:16', title: 'Part of the week.', text: 'The payment becomes part of this week’s bar, and “today” steps forward a week.', ground: '#F4F4F4', ink: '#0E0E0E' },
            { image: still('film-19-6s', 'Frame from the Nexora film: the Nexora view above the bank and the cash outlook, all three joined by rails, with the cash position updated.'), label: '0:19', title: 'Connected.', text: 'The reading reaches the Nexora view, the cash position ticks up, and the camera heads back to the bank for the next payment.', ground: '#FAFAFA', ink: '#0E0E0E' },
          ],
        },
        {
          kind: 'film',
          src: '/media/cases/nexora/nexora-film-720.mp4',
          poster: '/media/cases/nexora/nexora-film-poster.webp',
          label: 'The Nexora film, “One payment”: a payment leaves the bank, is matched to its invoice, becomes part of the weekly cash outlook and updates the cash position, which informs the next payment.',
          duration: '0:24',
        },
      ],
    },
    {
      label: 'The system',
      blocks: [
        {
          kind: 'opener',
          label: 'The thinking',
          title: 'One object, *one meaning.*',
          text: 'Each object means the same thing everywhere it appears, in the hero, in each section and in the film. A visitor who learns the coin in the hero can read every drawing after it.',
        },
        {
          kind: 'points',
          items: [
            { title: 'A coin is a payment', text: 'Single coins travel the lanes; stacks sit where payments have collected.' },
            { title: 'A document with a pin is an invoice', text: 'A filled pin means matched. An open ring means it needs review.' },
            { title: 'A bar is a week of cash', text: 'Solid for received, ink for today, a dashed outline for what is expected.' },
            { title: 'A rail is a connection', text: 'A flow line along it shows which way the information moves.' },
            { title: 'The device with three lights is Nexora', text: 'One light per stream: payments, invoices, cash flow.' },
            { title: 'Ink means “look here”', text: 'Everything is drawn in white and greys. Black is kept for the one thing that matters in each scene.' },
          ],
        },
        {
          kind: 'prose',
          title: 'Drawn from *one kit.*',
          body: [
            'An early review found the drawings rendering at anywhere from 0.68× to 1.05× of their size, with coins, documents and the device at different scales, so they did not feel like one family. They were rebuilt from a single kit of parts.',
            'One 30° projection for every drawing, one world unit to one CSS pixel. Silhouettes, details and emphasis each have one stroke weight; every object has a white top, two grey sides and one soft contact shadow.',
          ],
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            shot('problem', 860, 'The problem section: “Your money moves across the business. Your visibility should too.” Three platforms with dotted gaps between them.'),
            shot('trust', 958, 'The trust section: named connections pass through gates into the Nexora device, beside three statements about connections, access and an audit trail.'),
          ],
          captions: ['01 The problem: three tools, with nothing connecting them.', '06 Trust: each connection passes a gate before it reaches the view.'],
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Ink', hex: '#0E0E0E', role: 'Type, actions and the one thing to look at' },
            { name: 'Ink 2', hex: '#2B2B2B', role: 'Secondary text' },
            { name: 'Mute', hex: '#737373', role: 'Body copy and labels' },
            { name: 'Soft', hex: '#A6A6A6', role: 'Quiet labels' },
            { name: 'Line', hex: '#ECECEC', role: 'Frame lines and dividers' },
            { name: 'Panel', hex: '#FAFAFA', role: 'Dashboard and panel backgrounds' },
          ],
          note: 'No brand colour, on purpose. From the site’s design tokens.',
          type: { family: 'Inter Tight', text: 'Inter Tight at weight 500 with tight tracking for the display headings; Inter for body copy, labels and the dashboard.' },
        },
      ],
    },
    {
      label: 'The product',
      ground: 'soft',
      blocks: [
        {
          kind: 'page',
          label: 'The product',
          title: 'The details behind *every decision.*',
          text: 'The product preview is built in HTML, not placed as an image. Its callouts make the page’s promises concrete: totals that agree, exceptions listed with their reason and amount, and a status on every line. The data is a labelled sample workspace.',
          image: shot('dashboard', 1139, 'The desktop dashboard: a sidebar, four totals, a weekly cash-inflow chart with received and expected bars, a needs-review queue and recent transactions with statuses.'),
          caption: 'From 1024px: the full layout. Figures shown are illustrative.',
        },
        {
          kind: 'live',
          text: 'The product preview is part of the live page, built in HTML.',
        },
        {
          kind: 'annotated',
          image: img(s, 'phone-dashboard', 696, 1946, [400, 696], 'The phone dashboard: Overview with the month’s received total, three tiles for outstanding, expected and needs review, an 8-week inflow chart, the review queue, recent activity and a tab bar.', 'phone'),
          side: [img(s, 'dashboard-tablet', 1200, 1616, [700, 1200], 'The dashboard at tablet width: a single column of totals, chart, review queue and transactions, without the sidebar.', 'browser')],
          marks: [
            { title: 'One lead figure', text: 'The month’s received total, with three smaller tiles beneath it.', x: 90, y: 13 },
            { title: 'An 8-week chart', text: 'Received weeks solid, today marked, expected weeks outlined.', x: 90, y: 32 },
            { title: 'The review queue', text: 'Each exception with its reason and amount, as on desktop.', x: 90, y: 55 },
            { title: 'Recent activity and tabs', text: 'The latest payments with their status, and a tab bar for the other views.', x: 90, y: 78 },
          ],
          caption: 'Composed for the phone, not shrunk: no sideways scrolling, no scrolling inside the card, no text under 11px. Beside it, the single-column tablet layout.',
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [
            phone('phone-hero', 'The Nexora hero on a phone: the headline, two actions, and the isometric device with its payment, invoice and cash-flow arms.'),
            phone('phone-problem', 'The problem illustration on a phone: the bank portal, invoicing tool and spreadsheet stacked vertically with dotted gaps between them.'),
            phone('phone-how', 'How it works on a phone: a vertical path joining three stations, with Step 1 Connect beneath.'),
          ],
          caption: 'On phones the drawings are recomposed vertically, not scaled down.',
        },
      ],
    },
    {
      label: 'The build',
      blocks: [
        {
          kind: 'opener',
          label: 'Bringing Nexora to life',
          title: 'Built *without a framework.*',
          text: 'A static site with no dependencies. A Node script draws every illustration as inline SVG at build time, so each coin, rail, document and bar is its own element that can move. The film is rendered from the same kit.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Motion is opt-in', text: 'Motion turns on only when reduced motion is off. Without it, every drawing shows its final state, and a 2.5-second failsafe removes motion if the script fails to start.' },
            { title: 'One scroll engine', text: 'One observer handles reveals. Only scenes in view are measured, once per frame, and loops run only while their illustration is on screen.' },
            { title: 'The film as code', text: 'The whole film is a function of time, captured in headless Chrome at twice the resolution and encoded at 1920×1080, 60 fps.' },
            { title: 'Rendered on a small machine', text: 'The first render ran out of memory. The renderer was rebuilt to resume where it stopped and restart Chrome every 120 frames.' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            shot('platform', 1466, 'The platform section, “Three views of the same money.”: payment visibility, invoice reconciliation and cash-flow intelligence, each with its own drawing.'),
            shot('principles', 907, 'The principles section: three stacked layers beside one connected view, clear exceptions, and decisions with context.'),
            shot('how-it-works', 1062, 'How it works: three stations joined by a path, above the steps Connect, Reconcile and Understand.'),
            shot('closing', 660, 'The closing section: “Know what has moved. Know what remains. Know what comes next.” beside a round platform holding payments, invoices and expected inflows.'),
          ],
          captions: ['The platform.', 'Principles.', 'How it works.', 'The close, a bookend to the hero.'],
        },
      ],
    },
  ],
  closing: 'A landing page where the illustrations do the explaining: one payment, followed from the bank to a decision, in the same drawn language on the page and in the film.',
  credits: [
    { what: 'The overview on a phone over a desk', source: 'A Pexels photo with the Nexora screen mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
