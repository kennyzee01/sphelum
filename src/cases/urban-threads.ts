import { img, photo, type CaseStudy } from './types';

/*
  Urban Threads: from Aurel/web/src/content/studio/urban-threads.ts (the Urban Threads Behance
  presentation). The post has no written story, so the page describes what the pages show. Flags
  kept from the record: the home page's collaboration with a real artist is left out; prices mix
  "#" and "₦" and "Available" is misspelt on the product cards (shown as designed, not repeated);
  colours are sampled from the designs.

  Art direction: the street. Young people in their own streetwear (Pexels, credited below)
  carry product cards cut from This Week's Drop, so the store sits where the clothes are worn.
*/

const s = 'urban-threads';
const shot = (name: string, h: number, alt: string) => img(s, name, 1600, h, [900, 1600], alt, 'browser');
const pic = (name: string, h: number, alt: string) => img(s, name, 1600, h, [900, 1600], alt);
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const UI = {
  tee: img(s, 'ui-tee', 460, 847, [230, 460], 'A This Week’s Drop product card: an oversized tee with a red Tokyo print, its price, colours and a wishlist heart.'),
  kicks: img(s, 'ui-kicks', 460, 847, [230, 460], 'A This Week’s Drop product card: monochrome kicks, with price, colours and a wishlist heart.'),
};

export const urbanThreads: CaseStudy = {
  slug: s,
  name: 'Urban Threads',
  category: 'Website design',
  description: 'Urban Threads: an e-commerce website for a Gen Z streetwear brand, bold, minimal and built around drops, trends and self-expression. A website design case study.',
  theme: {
    paper: '#EFEFEF',
    ink: '#1A1A1A',
    accent: '#E44E3C',
    deep: '#1A1A1A',
    onDeep: '#F6F6F6',
    soft: '#FBE4E0',
    display: { family: 'Archivo Black', weight: 400, tracking: '-0.03em', upper: true },
    fonts: 'Archivo+Black',
  },
  hero: {
    layout: 'stage',
    title: 'Designed *for Gen Z.*',
    lead: 'An online store for Urban Threads, a Gen Z fashion brand making bold, minimal streetwear inspired by culture, trends and self-expression.',
    image: shot('hero', 1268, 'The Urban Threads home page hero: two models in red and orange streetwear against a red and ochre wall, “Buy one, Get one free. Code: Swagwi”, with Shop now and Learn more, above This Week’s Drop.'),
    facts: [
      ['Role', 'Website design, e-commerce'],
      ['Platform', 'Web'],
      ['Audience', 'Gen Z'],
      ['Navigation', 'Men, Women, Kids, Beauty'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'Drops, trends *and self-expression.*',
          text: 'The home page opens on full-bleed photography with a promo code, then moves through This Week’s Drop, shop-by-mood categories under Hot With Gen Z, and Fits Going Viral Right Now, with looks tagged as trending on TikTok and Instagram.',
        },
        {
          kind: 'scene',
          photo: px('px-crew', 3639, 'Three young friends in streetwear standing together in a park: a vest and baggy jeans, a cropped top and cargo trousers, a white tee and boots.'),
          focus: '50% 55%',
          layers: [
            { image: UI.tee, x: 6, y: 10, w: 14, mx: 6, my: 6, mw: 38, speed: 0.6 },
            { image: UI.kicks, x: 80, y: 30, w: 14, mx: 56, my: 40, mw: 38, speed: 1 },
          ],
          caption: 'Cards from This Week’s Drop, where the clothes are worn.',
        },
      ],
    },
    {
      label: 'The home page',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'The home page',
          title: 'Built *around the drop.*',
          text: 'Product rows, mood categories and street-style looks, each with its own heading in the brand’s heavy display type.',
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            shot('drop', 1119, 'This Week’s Drop: a row of product cards (an oversized tee, monochrome kicks, baggy cargo pants) with prices, colour options and wishlist hearts.'),
            shot('genz', 1063, 'Hot With Gen Z: four photo tiles for Streetwear, Summer Vibes, Accessories and Minimal Mood.'),
            shot('viral', 1315, 'Fits Going Viral Right Now: street-style photos tagged Trending on TikTok and Trending on Instagram, with carousel arrows.'),
          ],
          captions: ['This Week’s Drop.', 'Hot With Gen Z: shop by mood.', 'Fits Going Viral Right Now.'],
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            px('px-jersey', 3250, 'Two young men in football jerseys and wide jeans, sitting against stacked crates.'),
            px('px-steps', 3900, 'Friends in bright streetwear sitting together on concrete steps.'),
          ],
          captions: ['Bold, minimal, worn.', 'The audience the store is built for.'],
        },
      ],
    },
    {
      label: 'Shopping',
      blocks: [
        {
          kind: 'feature',
          image: pic('reflection', 1259, 'An editorial banner: a model in an orange dress reflected in a round mirror, “Fashion is reflection. Join the movement, wear the vibe, and make it your own.”, with Shop now.'),
          label: 'Shopping',
          title: 'Fashion is *reflection.*',
          text: 'A second page leads with an editorial banner, “Fashion is reflection”, then a Top Picks For You grid of products, then a newsletter sign-up and the footer.',
        },
        {
          kind: 'page',
          title: 'Top picks, *four across.*',
          text: 'Every card in the grid carries the name, the price, the colours it comes in and a wishlist heart, from a graphic hoodie and cargo pants to a layered necklace.',
          image: pic('picks', 2379, 'Top Picks For You: a grid of twelve products, from a graphic hoodie and cargo pants to a layered necklace, each with price and colour options.'),
        },
        {
          kind: 'bleed',
          image: photo(s, 'photo-laptop', 2000, 1125, [900, 1600, 2000], 'The Urban Threads home page on a laptop in a bright, white room.'),
          caption: 'The home page hero, on a laptop.',
        },
      ],
    },
    {
      label: 'Visual language',
      ground: 'soft',
      blocks: [
        {
          kind: 'feature',
          flip: true,
          image: pic('screen', 1031, 'The Urban Threads hero on a widescreen display.'),
          label: 'Visual language',
          title: 'Bold *and minimal.*',
          text: 'A warm red-orange for the brand’s tape and accents, near-black for type and the heavy display headings, and a light grey page behind the photography.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Urban red', hex: '#E44E3C', role: 'Brand tape and accents' },
            { name: 'Near-black', hex: '#1A1A1A', role: 'Type and headings' },
            { name: 'Light grey', hex: '#EFEFEF', role: 'Page background' },
          ],
          note: 'Sampled from the designs.',
        },
        {
          kind: 'video',
          slot: 'urban-threads/site',
          still: pic('cover', 1219, 'A model in a cream puffer jacket and sunglasses, crossed by bands of Urban Threads tape, with a product card for the puffer jacket.'),
          stillCaption: 'The campaign cover, with a product card for the puffer jacket.',
        },
      ],
    },
  ],
  closing: 'Wear the vibe, make it your own: an online store built around the clothes, the drops and the people wearing them.',
  credits: [
    { what: 'Three friends in streetwear', source: 'Kold Shots, Pexels photo 36375446', url: 'https://www.pexels.com/photo/36375446/', licence: 'Pexels licence' },
    { what: 'Two men in football jerseys', source: 'fav.img, Pexels photo 38866399', url: 'https://www.pexels.com/photo/38866399/', licence: 'Pexels licence' },
    { what: 'Friends on concrete steps', source: 'RDNE Stock project, Pexels photo 5899019', url: 'https://www.pexels.com/photo/5899019/', licence: 'Pexels licence' },
    { what: 'The home page on a laptop', source: 'A Pexels photo with the Urban Threads page mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
