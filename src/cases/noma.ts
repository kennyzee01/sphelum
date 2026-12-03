import { img, photo, type CaseStudy } from './types';

/*
  Noma: from Aurel/web/src/content/studio/noma.ts (the session that designed and built it, the
  project folder and the running app). Flags kept from the record:
  - Built and tested in its web build only; the Supabase backend is written but not connected,
    so data stays on the device. It is not in an app store.
  - The three films were rendered from the Figma designs before the app was built, so they show
    an earlier Home and mock ratings the app dropped. They are captioned as design-stage films.
  - International destination copy and photos are sample content; the Nigerian places are
    researched. No users, research, ratings or results exist to report.

  Art direction: the places come first. Gion at dusk (the record's own opening photograph) with
  the route standing in the lane; then a coast and a beach (Pexels, credited below) carrying the
  screens that lead to them. The beach is not named as a Noma place.
*/

const s = 'noma';
const phone = (name: string, alt: string) => img(s, name, 780, 1688, [400, 780], alt, 'phone');
const screen = (name: string, alt: string) => img(s, name, 780, 1688, [390, 780], alt);
const still = (name: string, alt: string) => img(s, name, 1600, 900, [900, 1600], alt);

const P = {
  home: phone('home', 'NOMA Home in Lagos with the Nature category on: the search field, an Up next card for a three-day Kyoto trip, Lekki Conservation Centre around Lagos, and the Inspire me button.'),
  watch: phone('watch', 'Watch: a full-screen aerial clip of the Lekki-Ikoyi Link Bridge with Like, Save, Share and sound controls, the place name, a credit to the filmmaker on Pexels, and View place.'),
  discover: phone('discover', 'Discover: “Discovering in Lagos, Nigeria”, Lagos / Nigeria / World scopes, category chips and 50 places in Lagos with a list or map view.'),
  discoverList: phone('discover-list', 'Discover list in Lagos: New Afrika Shrine and Johnson Jakande Tinubu Park with photos, kind, distance from Ikeja and a one-line description.'),
  mood: phone('inspire-mood', 'Inspire Me, step 1 of 3: “What are you in the mood for?” with Slow mornings and Beach escapes picked from six photo tiles.'),
  feel: phone('inspire-feel', 'Inspire Me, step 2: “How should it feel?” with atmosphere, length, season and budget chips; Romantic and About a week are selected.'),
  results: phone('inspire-results', 'Inspire Me results: “3 places for you”, with Amalfi Coast, Italy as the best match for beaches and a seven-day stay.'),
  why: phone('inspire-why', 'The best match’s “Why it fits” list, followed by Bali and Maldives under Also for you, and Shuffle and Explore buttons.'),
  kyoto: phone('kyoto', 'The Kyoto destination page: a cherry tree in bloom over a pagoda, a photo strip, the name and summary, the weather, the season and the ideal stay, Good for tags, and Plan Kyoto.'),
  tips: phone('kyoto-tips', 'Further down the Kyoto page: the Gion at dusk experience card, a month bar for the best time to visit, and numbered local tips.'),
  dates: phone('plan-dates', 'Add Kyoto to a trip: New trip selected and a November calendar with the 27th to the 29th picked, and Create trip.'),
  trip: phone('trip', 'The Kyoto trip: 27–29 Nov, 3 days, 3 places, days to go, days planned and the weather, then a card for each day.'),
  itinerary: phone('itinerary', 'The itinerary for Day 01: Nishiki Market and Tea in Uji in the morning, Gion at dusk in the evening, each with a photo and View place.'),
  edit: phone('itinerary-edit', 'Edit Day 01: “Hold and drag to reorder. Times shift to fit.”, with 09:30 Nishiki Market, 11:15 Tea in Uji and 17:30 Gion at dusk as a set time.'),
  trips: phone('trips', 'Trips: the upcoming Kyoto trip with an “In 3 days” badge, its progress and Saved places.'),
  tarkwa: phone('place-tarkwa', 'The Tarkwa Bay Beach place page: a credited photo, beach 23 km from Ikeja, a short description, tags, “Public information · not verified by NOMA”, Directions and Watch a clip.'),
  budget: phone('place-budget', 'The visit budget on Tarkwa Bay Beach: visitors, an entry fee marked “needs confirmation”, and the visitor’s own estimates for activities, food and transport.'),
  location: phone('place-location', 'Tarkwa Bay Beach location and reviews: a map, “Reached by boat, so we don’t estimate a travel time”, Directions, and an empty reviews state.'),
  hours: phone('place-hours', 'Nike Art Gallery opening hours: “Hours from OpenStreetMap · not verified by NOMA”, Open now · closes 6pm, and the week’s hours.'),
  search: phone('search', 'Search: “Ideas to start with” and Browse by mood: Beaches, Nature, Culture, City escapes and Food.'),
  signin: phone('signin', 'Sign in: “Welcome back”, Continue with Google, email and password, and a small Demo account caption.'),
  profile: phone('profile', 'Profile: trips, countries and saved counts, Your travel, and settings including trip reminders, discovery location, language and currency.'),
};

/* The screens as rounded cards, to stand in a photograph. */
const UI = {
  home: screen('ui-home', P.home.alt),
  kyoto: screen('ui-kyoto', P.kyoto.alt),
  results: screen('ui-results', P.results.alt),
  tarkwa: screen('ui-tarkwa', P.tarkwa.alt),
  nishiki: img(s, 'ui-nishiki', 702, 204, [351, 702], 'An itinerary card: Nishiki Market, Taste · 1h 30m, View place.'),
};

export const noma: CaseStudy = {
  slug: s,
  name: 'Noma',
  category: 'Product design and development',
  description: 'Noma: a travel discovery and planning app that starts before the destination, through a photograph, a short video, a mood or a place nearby, then turns it into a planned trip. Designed and built.',
  theme: {
    paper: '#F5F7F9',
    ink: '#1F2933',
    accent: '#2288ED',
    deep: '#0F1720',
    onDeep: '#EEF6FE',
    soft: '#EEF6FE',
    display: { family: 'Mona Sans', weight: 600, tracking: '-0.05em' },
    fonts: 'Mona+Sans:ital,wght@0,500;0,600;1,600',
  },
  hero: {
    layout: 'photo',
    title: 'Find somewhere *worth experiencing.*',
    lead: 'A new way to discover places, plan journeys and find your next somewhere.',
    image: photo(s, 'photo-gion', 2400, 1603, [900, 1600, 2400], 'A quiet stone lane in Gion, Kyoto, at dusk, lined with wooden machiya and a few lit lanterns.'),
    focus: '50% 50%',
    // Composed as one product cluster beside the headline, never over it: placed by
    // .cs-hero[data-case='noma'] in case.css. Back to front: Home, the Kyoto page, a day's stop.
    layers: [
      { image: UI.home, x: 64, y: 30, w: 12, speed: 0.4 },
      { image: UI.kyoto, x: 72, y: 20, w: 15, speed: 0.8 },
      { image: UI.nishiki, x: 60, y: 64, w: 19, speed: 1 },
    ],
    facts: [
      ['Role', 'Product design, interaction design, motion design, mobile development'],
      ['Platform', 'Mobile app (iOS and Android, built with Expo)'],
      ['Deliverables', 'Figma design system and screens, three product films, working app'],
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
          title: 'Discovery *before booking.*',
          text: 'Most travel apps begin with a destination you have already chosen. Noma begins earlier: with a photograph that catches your eye, a short clip, a mood, or a place nearby. Then it helps you save it and plan the days.',
        },
        {
          kind: 'prose',
          title: 'From three screens *to a working app.*',
          body: [
            'People don’t always know where they want to go. Sometimes they see a beautiful place and become curious; sometimes they just want to get away and need a nudge. Noma gives both a way in, then carries the idea through to a saved place and a day-by-day plan.',
            'It started as three screens in Figma. They were extended into a complete product design, interaction specs and three motion films, then the app itself was built in phases: authentication, discovery, Inspire Me, trips and itinerary editing, a video feed called Watch, and location-aware discovery that starts in Nigeria and works abroad.',
          ],
          facts: [
            ['Audience', 'People who want to travel or go out, near or far, without a destination in mind'],
            ['Built with', 'Expo (React Native, TypeScript), Expo Router, Reanimated, Supabase'],
          ],
        },
        {
          kind: 'statement',
          text: 'You want to travel. *You just don’t know where.*',
          note: 'Booking sites are good at the last step. The harder part comes first, when the idea of a trip has no shape yet, so Noma puts inspiration first and listings second, and treats a beach across town and a city across the world as the same kind of discovery.',
        },
      ],
    },
    {
      label: 'Ways in',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'The experience',
          title: 'Four ways *to find a place.*',
          text: 'Every route ends in the same place: a page about somewhere worth going, with a way to save it and plan it.',
        },
        {
          kind: 'feature',
          image: photo(s, 'photo-hand', 1600, 2400, [900, 1600], 'The NOMA Kyoto page on an iPhone, held in one hand beside a leafy plant.'),
          label: '01 Through a photograph',
          title: 'One picture, *then the place.*',
          text: 'Destinations lead with photography: a full-bleed image with a strip of more photos, then live weather (from Open-Meteo, with only the coordinates sent), the season and best months for the hemisphere, and how long to stay.',
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [P.watch, P.home, P.mood],
          captions: ['02 Watch: a vertical feed of licensed, credited clips, each linked to a real place.', 'Home, around you.', '03 Inspire Me: up to three moods.'],
        },
        {
          kind: 'scene',
          label: '03 Through a mood',
          title: 'Three questions, *three places.*',
          text: 'For someone with the time and the wish to travel but no destination: pick up to three moods, say how it should feel and for how long, and Noma shows three matches, each with the reasons it fits. Shuffle never repeats a place.',
          photo: photo(s, 'px-amalfi', 2600, 1630, [800, 1400, 2000, 2600], 'A coastal town climbing steep green cliffs above a deep blue sea.'),
          focus: '70% 50%',
          layers: [{ image: UI.results, x: 8, y: 8, w: 19, mx: 8, my: 8, mw: 46, speed: 0.7 }],
          caption: 'Inspire Me results over a cliffside coast. The budget step is saved, but the screen says it doesn’t change the matches yet: there is no price data behind it.',
        },
        {
          kind: 'scene',
          label: '04 Around you',
          title: 'Worth experiencing, *nearby.*',
          text: 'Noma is also for an afternoon out. In Lagos, Home and Discover show places around you with their distance, and the same pages work for another state or another country. Place pages adapt: a beach gets a map and boat access, a gallery gets its opening hours.',
          photo: photo(s, 'px-beach', 2600, 1733, [800, 1400, 2000, 2600], 'People on a wide sandy beach as waves come in under a grey sky.'),
          focus: '35% 50%',
          layers: [{ image: UI.tarkwa, x: 72, y: 8, w: 19, mx: 46, my: 8, mw: 46, speed: 0.7 }],
          caption: 'The Tarkwa Bay Beach place page over a beach. The photograph is a Pexels photo of another beach, not Tarkwa Bay.',
        },
      ],
    },
    {
      label: 'Principles',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'Product principles',
          title: 'What Noma *puts first.*',
          text: 'The brief set out the product’s philosophy before any screen was drawn. Each principle became a concrete decision.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Discovery before booking', text: 'Noma doesn’t sell anything. Flights and stays are notes you keep in a trip, not bookings.' },
            { title: 'Inspiration before a destination', text: 'Photographs, video and moods come before search fields and filters.' },
            { title: 'Experiences, not listings', text: 'A destination leads with what you can do there: Gion at dusk, tea in Uji, a boat to Tarkwa Bay.' },
            { title: 'Planning that feels effortless', text: 'Days are built by dragging places into order; the times rearrange themselves.' },
            { title: 'Personal, not overwhelming', text: 'Preferences re-rank what you see. Inspire Me asks three short questions and shows three places.' },
            { title: 'Honest by default', text: 'No invented ratings, prices or opening hours. When something is unknown, the app says so.' },
          ],
        },
        {
          kind: 'annotated',
          image: P.kyoto,
          side: [P.trip],
          marks: [
            { title: 'Photographs first', text: 'Thumbnails swap the main photo; the last one opens a full-screen gallery.', x: 90, y: 41 },
            { title: 'Weather, season, stay', text: 'Live weather, the best months to visit and an ideal length of stay, which replaced the design’s rating: there was no real source for ratings.', x: 90, y: 65 },
            { title: 'Good for', text: 'What the place suits, matched against your travel preferences.', x: 90, y: 80 },
            { title: 'One clear next step', text: 'Plan Kyoto. Once it is in a trip, the button becomes Open itinerary.', x: 90, y: 95 },
          ],
          caption: 'The Kyoto destination page and the trip it becomes.',
        },
      ],
    },
    {
      label: 'Planning',
      blocks: [
        {
          kind: 'opener',
          label: 'Planning',
          title: 'Days that *rearrange themselves.*',
          text: 'A trip is a set of days, and each day a timeline. Places follow each other with travel time in between, and when you drag one to a new position, every time after it updates as you move.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: P.dates, label: 'Plan Kyoto', title: 'A new trip with its dates.', text: 'Days start at 09:30, with a 15-minute buffer between places.', ground: '#F5F7F9', ink: '#1F2933' },
            { image: P.itinerary, label: 'Day 01', title: 'Morning and evening.', text: 'A place with a set time, like Gion at dusk at 17:30, keeps it while the others move around it.', ground: '#EEF6FE', ink: '#1F2933' },
            { image: P.edit, label: 'Edit', title: 'Hold and drag to reorder.', text: 'A start time that overlaps the place before is refused, with the earliest time that works and a “Let it flow” option. Done saves the whole day; removing a place offers Undo.', ground: '#DCEBFC', ink: '#1F2933' },
          ],
        },
        {
          kind: 'film',
          src: '/media/cases/noma/noma-itinerary-720.mp4',
          poster: '/media/cases/noma/noma-itinerary-poster.webp',
          label: 'Edit Day, from the Figma designs: a card lifts, the list makes room and the times shift; then a time is adjusted, a place swiped away and restored with Undo.',
          duration: '0:15',
        },
      ],
    },
    {
      label: 'Motion',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'The films',
          title: 'Discovery, *one picture at a time.*',
          text: 'Three visual films with no captions or slogans: the only text is the interface. They were rendered from the Figma designs before the app was built, so a few details, such as the Home screen and a mock rating, differ from the app shown here.',
        },
        {
          kind: 'film',
          src: '/media/cases/noma/noma-film-720.mp4',
          sound: true,
          poster: '/media/cases/noma/noma-film-poster.webp',
          label: 'The NOMA discovery film, from the Figma designs: from the Home screen to a cherry-blossom photograph, into the Kyoto page, its gallery and an experience, then planning the trip.',
          duration: '0:30',
        },
        {
          kind: 'film',
          src: '/media/cases/noma/noma-inspire-720.mp4',
          sound: true,
          poster: '/media/cases/noma/noma-inspire-poster.webp',
          label: 'Inspire Me, from the Figma designs: moods, feel, and three places that fit.',
          duration: '0:27',
        },
        {
          kind: 'bleed',
          image: still('still-composition', 'A still from the NOMA films: four phones on a dark field showing a full-screen photo of Maruyama Park, an itinerary with a “Dinner in Pontocho added to Day 01” toast, the Kyoto page and Inspire Me results.'),
          caption: 'A still from the design-stage films: gallery, itinerary, destination and Inspire Me.',
        },
      ],
    },
    {
      label: 'Trust',
      blocks: [
        {
          kind: 'opener',
          label: 'Trust',
          title: 'Honest about *what it knows.*',
          text: 'Noma shows real information where there is a source for it, and says plainly when there isn’t. Its Nigerian catalogue was researched for the app: 95 places across 26 states and the FCT, 50 of them in Lagos, each with its sources.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Never “Closed” by guesswork', text: 'Opening hours come from OpenStreetMap where a mapper recorded them. Missing hours read “Hours unavailable”.' },
            { title: 'Sources on every place', text: 'Public information is labelled “not verified by NOMA”, and each photo carries its credit and licence.' },
            { title: 'A budget you can trust', text: 'Entry fees are marked “needs confirmation” unless a business publishes them; transport is always your own estimate.' },
            { title: 'Reviews only from travellers', text: 'No seeded ratings. A place without reviews says so, and invites the first one.' },
            { title: 'No made-up distances', text: 'A place reached by boat gets no road-time estimate, and a place without a mapped point gets no pin.' },
            { title: 'Verified means checked', text: 'Businesses can manage their listing, but the Verified badge appears only after a document check.' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [P.tarkwa, P.budget, P.location, P.hours],
          caption: 'Tarkwa Bay Beach (overview, visit budget, location and reviews) and Nike Art Gallery’s opening hours.',
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [P.discover, P.discoverList, P.search, P.feel, P.why, P.trips, P.profile, P.signin],
          captions: ['Discover.', 'Discover, as a list.', 'Search by mood.', 'Inspire Me, step two.', 'Why it fits.', 'Trips.', 'Profile.', 'Sign in.'],
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Primary', hex: '#2288ED', role: 'Actions, selection and the wordmark' },
            { name: 'Primary pressed', hex: '#1A6FC4', role: 'Pressed states' },
            { name: 'Primary subtle', hex: '#EEF6FE', role: 'Selected chips and highlighted cards' },
            { name: 'Text', hex: '#1F2933', role: 'Headings and body' },
            { name: 'Secondary', hex: '#5F6B78', role: 'Supporting text' },
            { name: 'Surface', hex: '#F5F7F9', role: 'Cards, fields and info strips' },
            { name: 'Success', hex: '#1F9D63', role: '“Open now” and confirmations' },
            { name: 'Favourite', hex: '#F2464E', role: 'Saved places' },
          ],
          note: 'The interface stays quiet so the places can be loud. From the app’s design tokens, copied from the Figma variables.',
          type: { family: 'Mona Sans', text: 'Mona Sans in three weights sets everything, from the 40px display headlines to labels.' },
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
          title: 'Built, tested, *and still going.*',
          text: 'Noma works end to end in its web build: sign-in, discovery, Inspire Me, saving, trips and itinerary editing, Watch, location-aware discovery and business listings. What remains is what turns a working app into a released one.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Connect the backend', text: 'The Supabase schema, policies and storage are written but not yet connected, so data stays on the device for now.' },
            { title: 'Test on phones', text: 'Gestures, haptics, video and pinch-to-zoom have been checked in the browser, not yet on devices.' },
            { title: 'Real content abroad', text: 'The international destinations use sample copy and photographs; the Nigerian places are researched.' },
          ],
        },
      ],
    },
  ],
  closing: 'A travel app that starts with curiosity instead of a destination, and stays honest about what it knows all the way to the plan.',
  credits: [
    { what: 'A lane in Gion at dusk (opening)', source: 'Satoshi Hirayama, Pexels photo 7526808', url: 'https://www.pexels.com/photo/7526808/', licence: 'Pexels licence' },
    { what: 'A cliffside coast', source: 'Pixabay, Pexels photo 358223', url: 'https://www.pexels.com/photo/358223/', licence: 'Pexels licence' },
    { what: 'A beach', source: 'Vinícius Trindade, Pexels photo 21193068', url: 'https://www.pexels.com/photo/21193068/', licence: 'Pexels licence' },
    { what: 'The Kyoto page in a hand', source: 'A Pexels photo with the NOMA screen mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
