import { img, photo, type CaseStudy } from './types';

/*
  Aura: from Aurel/web/src/content/studio/aura.ts (the live site, its source and build notes).
  Flags kept from the record: the prices, stats, "used by" avatars and quote on the site are the
  design's own content, not results, so the stats capture isn't shown and none are repeated.
  Shop, search and cart are interface only. The site is live and still in development.
*/

const s = 'aura';
const shot = (name: string, alt: string) => img(s, name, 1600, 900, [900, 1600], alt, 'browser');
const phone = (name: string, alt: string) => img(s, name, 780, 1688, [400, 780], alt, 'phone');

export const aura: CaseStudy = {
  slug: s,
  name: 'Aura',
  category: 'Website design and development',
  description: 'Aura: the landing page for a fragrance house, taken from a Figma design to a live website where one perfume bottle carries the story. Live, and still in development.',
  theme: {
    paper: '#F8F4EE',
    ink: '#16090A',
    accent: '#A26A12',
    deep: '#5B0F12',
    onDeep: '#F8F4EE',
    soft: '#F0E0DD',
    display: { family: 'Cormorant Garamond', weight: 500, italic: true, tracking: '-0.025em' },
    fonts: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600',
  },
  hero: {
    layout: 'stage',
    title: 'Not just a scent. *It’s a presence.*',
    lead: 'The landing page for AURA, a fragrance house, from Figma design to a live, animated website.',
    image: shot('hero', 'The AURA hero: “Not Just a Scent. It’s a Presence.” and Explore the presence, beside a woman against a blue sky holding the Dilla Lucci bottle out to the camera, with product cards on the right.'),
    facts: [
      ['Role', 'Web design, creative development, motion design, front-end development'],
      ['Platform', 'Web, desktop and mobile'],
      ['Status', 'Live · In development'],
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
          title: 'Four scents, *one bottle.*',
          text: 'AURA is a fragrance house with four scents: Dilla Lucci, Emerald Couture, Luxury Gold and Burgundy Faceted. Each is the same shell-shaped bottle, in its own colour.',
        },
        {
          kind: 'prose',
          title: 'A finished design, *brought to life.*',
          body: [
            'The landing page introduces the scents one by one, then follows a single bottle through a spray, a closing cap and into the footer, where it becomes the R in AURA.',
            'The page was designed in Figma first. The brief for the build was not a straight conversion: keep the design’s integrity, and bring it to life with choreographed motion, transitions and interactions.',
          ],
          facts: [
            ['Built with', 'React, TypeScript and Vite, with GSAP and ScrollTrigger, Lenis smooth scroll and OGL for WebGL'],
            ['Design', '19 desktop frames in Figma'],
            ['Status', 'Live, still in development'],
          ],
        },
      ],
    },
    {
      label: 'Challenge',
      ground: 'deep',
      blocks: [
        {
          kind: 'feature',
          image: photo(s, 'photo-hands', 1600, 2400, [900, 1600], 'The AURA hero on a phone, held between two hands against dark fabric.'),
          label: 'The challenge',
          title: 'The design already implied the motion. *The build had to find it.*',
          text: 'The Figma board is one long page of 19 desktop frames. An audit before the build found that several of them are not separate sections but states of the same moment. Read as storyboards, they told the build where to pin, what to scrub and what to hand from one section to the next.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: shot('index', 'The collection index: a grid of the four fragrance names set in a light serif on cream.'), label: 'Frame 1', title: 'A grid of names.', text: 'The collection begins as an index of the fragrance names.', ground: '#EFE6DA', ink: '#16090A' },
            { image: shot('index-card', 'The same index a moment later: a card showing the Dilla Lucci bottle has emerged from the centre of the grid, pushing the names outward.'), label: 'Frame 2', title: 'A card emerges from its centre.', text: 'The next frame is the same grid a moment later, with the Dilla Lucci card pushing the names outward.', ground: '#E6D3C8', ink: '#16090A' },
            { image: shot('dilla', 'The Dilla Lucci scene: plum backdrop, the bottle between “Dilla” and “Lucci”, a gloved hand reaching down.'), label: 'Frame 3', title: 'The card opens into a scene.', text: 'The card opens into the full Dilla Lucci scene. Three frames, one storyboard: the page is one continuous piece, not ten sections in a row.', ground: '#4A0F24', ink: '#F8F4EE' },
          ],
        },
      ],
    },
    {
      label: 'Approach',
      blocks: [
        {
          kind: 'opener',
          label: 'Approach',
          title: 'Ideas that run *through the page.*',
          text: 'A strategy written before the build named the motifs the design keeps returning to. Every section was built around them rather than given its own effect.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'The bottle is the protagonist', text: 'It is in nearly every section. The scroll hands it from scene to scene instead of introducing it again.' },
            { title: 'Type splits around the product', text: '“Dilla | Lucci”, “Emerald | Couture”, “Lasting | Impressions”, and finally AU, the bottle, A.' },
            { title: 'One thread', text: 'The lavender wave under the hero and the blue ribbon tied around the scent notes are the same line, carried through the page.' },
            { title: 'Depth from layers', text: 'The hero is a sky, a model and a separate bottle, each moving at its own rate. Flowers sit in front of and behind the bottle.' },
            { title: 'One easing vocabulary', text: 'One curve for entrances, one for scrubbed travel and a short overshoot only for tactile things, so the whole site moves with one feel.' },
            { title: 'Reduced motion still works', text: 'With reduced motion on, smooth scrolling and pinning are off, and each storyboard state shows as its own still section.' },
          ],
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Cream', hex: '#F8F4EE', role: 'The page’s base' },
            { name: 'Ink', hex: '#000006', role: 'Type' },
            { name: 'Oxblood', hex: '#5B0F12', role: 'The footer and the burgundy scent' },
            { name: 'Blush', hex: '#F0E0DD', role: 'The bottle story' },
            { name: 'Notes', hex: '#DDEDF0', role: 'The scent notes' },
            { name: 'Lavender', hex: '#B4C3FF', role: 'The hero’s wave' },
            { name: 'Call to action', hex: '#0073FF', role: 'Buttons, with a glow' },
          ],
          note: 'From the site’s design tokens.',
          type: { family: 'Cormorant Garamond', text: 'Cormorant Garamond sets the display type, from the hero headline to the split scent names. Manrope sets body copy, labels and the interface.' },
        },
      ],
    },
    {
      label: 'The build',
      blocks: [
        {
          kind: 'opener',
          label: 'The build',
          title: 'One stage, *four personalities.*',
          text: 'The card from the name grid opens into a pinned scene, and scrolling changes its scent. Between scents the new colour rises through the old one along a noisy, ink-like front, rendered in WebGL.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: shot('dilla', 'The Dilla Lucci scene: plum backdrop, the bottle between “Dilla” and “Lucci”.'), label: '01', title: 'Dilla Lucci', text: 'The split title parts around the bottle, and a side index lets you jump straight to a scent.', ground: '#4A0F24', ink: '#F8F4EE' },
            { image: shot('emerald', 'The Emerald Couture scene: deep green backdrop, the green and gold bottle between “Emerald” and “Couture”.'), label: '02', title: 'Emerald Couture', text: 'The next name assembles as the colour rises, and the price and badge change with it.', ground: '#0D3A2A', ink: '#F8F4EE' },
            { image: shot('gold', 'The Luxury Gold scene: amber backdrop, the gold bottle between “Luxury” and “Gold”.'), label: '03', title: 'Luxury Gold', text: 'The backdrops are one WebGL plane, so the change is a single surface, not a cut.', ground: '#5E4022', ink: '#F8F4EE' },
            { image: shot('burgundy', 'The Burgundy Faceted scene: burgundy backdrop, the red bottle between “Burgundy” and “Faceted”.'), label: '04', title: 'Burgundy Faceted', text: 'The bottle the rest of the page follows.', ground: '#4A0A10', ink: '#F8F4EE' },
          ],
        },
        {
          kind: 'feature',
          image: shot('preloader', 'The AURA preloader: the AURA wordmark with its star above “Fragrance House” on warm cream, with the loading counter beneath.'),
          label: 'The first seconds',
          title: 'A preloader made from *the real logo.*',
          text: 'Built from the brand file itself: the star turns into place and catches the light, and the name blooms out of it. Its counter follows real loading, holding at 99 until every image the hero shows first is decoded. A broken image never blocks it, and after eight seconds the site opens regardless.',
          flip: true,
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            shot('hero-emerald', 'The hero switched to Emerald Couture: the same model now holds the green and gold bottle.'),
            shot('hero-gold', 'The hero switched to Luxury Gold: the model holds the gold bottle, with its card in the switcher.'),
          ],
          captions: ['Emerald Couture in the hero.', 'Luxury Gold in the hero.'],
          caption: 'The arrows switch the bottle in the model’s hand between the four scents, each cut out from its own photograph and lined up with the model so the hand doesn’t jump. The product cards follow.',
        },
        {
          kind: 'prose',
          title: 'Choosing *a mood.*',
          body: [
            'After the colour comes a quieter stretch. “How Do You Want To Be Remembered?” offers three moods, Untamed, Golden Hour and After Hours, on a carousel you drag, and each one tints the section.',
            'In Scent Notes, a blue ribbon is tied around a stack of notes, and as you scroll each note peels away to the next: The Compliment, The Presence, The Comfort, The Mystery.',
          ],
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            shot('golden-hour', 'How Do You Want To Be Remembered?: three mood cards, Untamed, Golden Hour in focus, and After Hours.'),
            shot('after-hours', 'The mood carousel dragged on to After Hours, with the section’s tint shifted to match.'),
            shot('note-1', 'Scent Notes: a blue ribbon tied around a stack of sticky notes, the top one yellow, 01 The Compliment.'),
            shot('note-3', 'Scent Notes further on: the orange note peeling away to reveal the green 03 The Comfort.'),
          ],
          captions: ['The mood carousel on Golden Hour.', 'Dragged on to After Hours.', '01 The Compliment, tied in the ribbon.', 'A note peels away to 03 The Comfort.'],
        },
        {
          kind: 'opener',
          label: 'The bottle story',
          title: 'You don’t just wear it. *You feel it.*',
          text: 'The design’s last frames show the bottle in three beats, and they became one pinned sequence. The mist is drawn on a canvas as a function of time, so the scroll can scrub it forwards and backwards exactly.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: shot('wear-it', 'The bottle story: “You Don’t Just Wear It.” beside the burgundy bottle standing among roses and lilies on blush.'), label: 'Beat 1', title: 'The bottle at rest.', text: 'It stands still among the flowers, cap on. An early version turned the whole bottle to aim the spray; it was rebuilt so only the nozzle, cut out as its own layer, turns.', ground: '#F0E0DD', ink: '#16090A' },
            { image: shot('mist', 'The bottle story mid-spray: the cap lifted and a fine mist leaving the nozzle as “You Don’t Just Wear It.” dissolves.'), label: 'Beat 2', title: 'The spray.', text: 'The cap lifts, the nozzle presses, and “You Don’t Just Wear It.” dissolves as the mist passes over it.', ground: '#EBD6D1', ink: '#16090A' },
            { image: shot('feel-it', 'The bottle story after the spray: “You Feel It.” beside the bottle, its cap lifted and the gold nozzle showing.'), label: 'Beat 3', title: '“You Feel It.”', text: 'The new line forms out of the haze. The heading used to be revealed through a mask one line tall, which cut the letters; they now rise fully drawn, behind the bottle.', ground: '#E6CFC9', ink: '#16090A' },
            { image: shot('lasting', 'Lasting Impressions: the same bottle, cap closed, standing between the words “Lasting” and “Impressions”.'), label: 'Beat 4', title: 'The cap closes, it doesn’t snap.', text: 'Scroll snapping was cutting the cap’s return short. Its closing now runs as one continuous move, and the next section waits until it has seated.', ground: '#E0C6C0', ink: '#16090A' },
            { image: shot('footer', 'The footer: the bouquet carries on over the top of the oxblood footer, and the bottle sits in place of the R in the large AURA wordmark.'), label: 'Beat 5', title: 'The bottle comes home.', text: 'Two copies of the same layers, one in each section, move on the same scroll value and are cut at the same edge, so on screen they read as one bottle easing down into the wordmark’s R.', ground: '#5B0F12', ink: '#F8F4EE' },
          ],
        },
        {
          kind: 'prose',
          title: 'Composed for the phone, *not shrunk.*',
          body: [
            'The Figma file has no mobile frames, so the phone layout was designed during the build: a reframed hero with the bottle at a balanced size, a mobile menu, and pinned sequences shortened for the smaller screen.',
            'It was checked at 375, 390, 414 and 430px and in landscape. On narrow screens the bottle rests in the footer instead of travelling into it.',
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [
            phone('phone-hero', 'The AURA hero on a phone: the headline, Explore the presence and the Dilla Lucci switcher above the model holding the bottle.'),
            phone('phone-notes', 'Scent Notes on a phone: the ribbon tied around the yellow note, 01 The Compliment.'),
            phone('phone-feel-it', 'The bottle story on a phone: “You Feel It.” above the bottle among the flowers.'),
            phone('phone-lasting', 'Lasting Impressions on a phone, the heading above the bottle.'),
            phone('phone-footer', 'The footer on a phone: the bottle in the AURA wordmark, with the footer links beneath.'),
          ],
          caption: 'The landing page on a phone, 390px wide.',
        },
        {
          kind: 'live',
          text: 'Everything in this chapter runs on the live site, on desktop and on phones.',
        },
        {
          kind: 'bleed',
          image: img(s, 'quote', 1600, 900, [900, 1600], 'A section of the Aura site: a woman in an oxblood dress holding a fan-shaped perfume bottle, beside the line “You don’t need to say a word to leave an impression.”'),
        },
        {
          kind: 'film',
          src: '/media/cases/aura/aura-film-1080.mp4',
          srcSmall: '/media/cases/aura/aura-film-720.mp4',
          sound: true,
          poster: '/media/cases/aura/aura-film-poster.webp',
          label: 'The AURA website showcase: the preloader, the hero switching between four scents, the collection, the mood carousel, the scent notes, the spray sequence and the bottle settling into the footer. Every movement is the page’s own animation.',
          duration: '1:01',
        },
      ],
    },
    {
      label: 'Where it stands',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Where it stands',
          title: 'Live, and *still in development.*',
          text: 'Every section described here works on desktop and on phones. It is not finished: the work so far is the experience, and the parts behind it are still to come.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Live now', text: 'The full landing page: preloader, hero, collection, stats, moods, scent notes, quote, bottle story and footer, on desktop and mobile.' },
            { title: 'No store yet', text: 'Shop, search and the cart are interface only, and the footer’s contact and social links are placeholders.' },
            { title: 'Narrow screens', text: 'At 820px and below the bottle doesn’t travel into the footer, and the flowers don’t extend over it.' },
            { title: 'Loading and reduced motion', text: 'On slow connections the page is blank until the script that draws the preloader arrives. With reduced motion on, the pinned sections after the collection were measured too high when last checked.' },
          ],
        },
      ],
    },
  ],
  closing: 'A finished design brought to life without being redrawn: one bottle, followed from a hand in the sky to the R of its own name.',
  credits: [
    { what: 'The phone held between two hands', source: 'Pexels photo 12876449, with the AURA hero mapped onto the screen', url: 'https://www.pexels.com/photo/12876449/', licence: 'Pexels licence' },
  ],
};
