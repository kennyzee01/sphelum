import { img, photo, type CaseStudy } from './types';

/*
  Homiez: from Aurel/web/src/content/studio/homiez.ts (the Homiez Figma case study and Behance
  presentation). A self-initiated project designed over six days. Survey figures are the
  presentation's highlights; the record gives no sample size, so none is given here.

  Art direction: shared rooms. Two students talking across their bunk beds and friends carrying a
  box (Pexels, credited below) carry the real match card, so the page is about the people the app
  puts together, not a phone on a backdrop.
*/

const s = 'homiez';
const phone = (name: string, alt: string) => img(s, name, 960, 1963, [480, 960], alt);
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const S = {
  splash: phone('splash', 'The Homiez splash screen: the homiez wordmark on white.'),
  onboard1: phone('onboard-1', 'Onboarding: two friends looking at a phone, with “Find the perfect roommate for you using homiez” and Get Started.'),
  onboard2: phone('onboard-2', 'Onboarding: two preference cards with match percentages, and “Tell us your preference and we hook you up right.”'),
  gender: phone('gender', 'Setup preference, step one: “What’s your preferred gender?” with Female selected.'),
  living: phone('living', 'Setup preference: “What’s your current living situation?” with Staying with family selected.'),
  budget: phone('budget', 'Setup preference: “What’s your budget range?” with a range slider, from and to fields and preset ranges.'),
  visitors: phone('visitors', 'Setup preference: “How do you feel about visitors?” with No Visitors selected.'),
  habits: phone('habits', 'Setup preference: “What are your daily habits?” with tags such as Night Owl, Study-Focused, Gym Enthusiast and Gamer.'),
  location: phone('location', 'Setup preference: “Choose your location”, with state and optional university selectors.'),
  home: phone('home', 'Home, Find a roommate: a match card for Tobi Kingsley with a match badge, location, yearly budget, an About me and lifestyle tags.'),
  map: phone('map', 'Search on a map of Lagos, with pins showing match percentages in different areas.'),
  filter: phone('filter', 'Filters: preferred gender, budget range and current living condition, with Apply.'),
  profile: phone('profile', 'A roommate profile overview: photo, match badge, location, budget, tags, living situation, About me and Send a message.'),
  chat: phone('chat', 'A chat between two potential roommates about the area, rent and bills.'),
  post: phone('post', 'Create a Quick Post: name, habits, current living situation, About and photos, with Post now.'),
};

const match = img(s, 'ui-match', 788, 878, [394, 788], 'A Homiez match card: Tobi Kingsley, 85% match, YabaTech, Lagos, ₦250,000–₦350,000 a year, an About me and the tags Party Lover, Neat Freak and Early Riser.');

export const homiez: CaseStudy = {
  slug: s,
  name: 'Homiez',
  category: 'Product design',
  description: 'Homiez: a roommate-matching app that helps students find the right roommate by vibe, budget and location. A self-initiated product design case study, designed in six days.',
  theme: {
    paper: '#F5F6F6',
    ink: '#0E2A45',
    accent: '#0695FF',
    deep: '#003257',
    onDeep: '#E6F2FD',
    soft: '#E6F2FD',
    display: { family: 'Sora', weight: 600, tracking: '-0.05em' },
    fonts: 'Sora:wght@500;600;700',
  },
  hero: {
    layout: 'photo',
    title: 'The right roommate, *before move-in.*',
    lead: 'Roommate matching built for students: preferences first, then matches, each with a percentage that shows how well two people fit before they ever talk.',
    image: px('px-dorm', 1734, 'Two students sitting on their beds in a shared room, one with her phone, talking across the room.'),
    focus: '45% 50%',
    layers: [{ image: match, x: 74, y: 10, w: 18, mx: 46, my: 8, mw: 48, speed: 0.7 }],
    facts: [
      ['Role', 'User research, UX flow, wireframes, UI design, prototyping'],
      ['Platform', 'Mobile app'],
      ['Timeline', 'Six days, self-initiated'],
      ['Tools', 'Figma, Miro, Photoshop, Google Forms'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'No drama. No regrets. *Just the right match.*',
          text: 'Students struggle to find compatible roommates: budgets don’t line up, lifestyles clash, and the room is too far from school. Most rely on WhatsApp groups and friends of friends, and find out too late.',
        },
        {
          kind: 'prose',
          title: 'Six days, *question to prototype.*',
          body: [
            'Homiez helps students find the right roommate by vibe, budget and location.',
            'Days one and two went to research and analysis, day three to the persona and ideation, day four to the user flow and wireframes, and days five and six to the UI and a prototype.',
          ],
          facts: [
            ['Project', 'Homiez (self-initiated)'],
            ['Role', 'User research, UX flow, wireframes, UI design, prototyping'],
          ],
        },
      ],
    },
    {
      label: 'Research',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Research',
          title: 'Students want *the right* roommate.',
          text: 'A survey of undergraduates asked how they find a roommate now, what they fear about living with one, and whether they would trust an app to do it.',
        },
        {
          kind: 'numbers',
          items: [
            { value: 83, suffix: '%', label: 'Admitted they have struggled to find compatible roommates' },
            { value: 60, suffix: '%', label: 'Wished for an easier way to find matching roommates' },
            { value: 93, suffix: '%', label: 'Would trust a platform that uses match percentages to connect them' },
          ],
          note: 'Highlights from the student survey.',
        },
        {
          kind: 'statement',
          text: 'Not just “a roommate”. *The right one:* habits, budget and location that line up.',
        },
      ],
    },
    {
      label: 'Analysis',
      blocks: [
        {
          kind: 'opener',
          label: 'Competitive analysis',
          title: 'Nobody matched *on compatibility.*',
          text: 'Three roommate platforms, compared feature by feature. All filtered by budget; none matched on compatibility, was designed for students or showed a match percentage.',
        },
        {
          kind: 'table',
          columns: ['Match on compatibility', 'Lifestyle filters', 'Budget filtering', 'Student-focused', 'Match percentage', 'In-app messaging'],
          rows: [
            { name: 'SpareRoom', cells: [false, true, true, false, false, true] },
            { name: 'Coinquilino', cells: [false, false, true, false, false, true] },
            { name: 'Immowelt', cells: [false, false, true, false, false, false] },
          ],
        },
        {
          kind: 'personas',
          personas: [
            {
              name: 'Blossom',
              meta: '20 · 200L Mass Communication · University of Lagos',
              image: img(s, 'persona', 900, 1158, [500, 900], 'Portrait of Blossom, the student persona, with headphones and a backpack.'),
              background: 'Just moved off-campus and tired of WhatsApp groups and “referral roommates”. She wants someone who doesn’t snore at 2am, cleans up after themselves and doesn’t argue about NEPA bills. Budget: tight. Vibe: must match.',
              goals: ['Find a roommate with a similar lifestyle and budget', 'Avoid stressful living situations', 'Live close to school, with peace of mind'],
              pains: ['Random roommates from WhatsApp groups with poor hygiene and bad habits', 'Roommates based in a different location', 'Budget mismatches'],
            },
          ],
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            img(s, 'flow', 1800, 1297, [1000, 1800], 'The Homiez user flow: app launch, onboarding and an optional post, then the dashboard with Home, Saved, Messages and Profile, and their screens.'),
            img(s, 'lofi', 1374, 1307, [1000, 1374], 'Low-fidelity wireframes of three screens: home, a list view and the map search with match pins.'),
          ],
          captions: ['The user flow, from launch to messaging a match.', 'Low-fidelity wireframes: home, results and the map.'],
        },
      ],
    },
    {
      label: 'The experience',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'The experience',
          title: 'How Homiez *made life easier* for Blossom.',
          text: 'The high-fidelity design follows Blossom from her first screen to her first conversation with a match.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: S.onboard2, label: 'Onboarding', title: 'Welcoming from the first tap.', text: 'The promise is clear from the start: tell us your preferences, and we’ll hook you up right.', ground: '#F5F6F6', ink: '#0E2A45' },
            { image: S.budget, label: 'Personalisation', title: 'Six quick questions about how she lives.', text: 'Gender, living situation, budget, visitors, daily habits and location, one per screen, with progress at the top and Skip always available. Budget is a range slider in naira per year.', ground: '#E6F2FD', ink: '#0E2A45' },
            { image: S.habits, label: 'Habits', title: 'Pick at least three.', text: 'Tags from Night Owl to Study-Focused say how she lives day to day.', ground: '#FFF3DE', ink: '#0E2A45' },
            { image: S.home, label: 'Matches', title: 'A match that felt real.', text: 'Habits, budget and lifestyle sit on the match card, enough to spark interest. She taps through to the profile and, when it still feels right, sends a message.', ground: '#E6F2FD', ink: '#0E2A45' },
            { image: S.map, label: 'Search', title: 'Searching smart, not scrolling.', text: 'Search opens a map of match percentages pinned across areas. Filters for budget, lifestyle and location make the search more intentional.', ground: '#003257', ink: '#E6F2FD' },
          ],
        },
        {
          kind: 'feature',
          image: px('px-move', 3900, 'Two friends in a bright flat holding a cardboard box between them.'),
          label: 'Conversation',
          title: 'From a match *to a plan.*',
          text: 'With one tap Blossom reached out to her match, and they were chatting: which area works, what rent and bills would come to, how they would split them. No awkward guesswork, just two people working out whether they fit.',
        },
        {
          kind: 'annotated',
          image: S.chat,
          side: [S.post],
          marks: [
            { x: 62, y: 27, title: 'The first message', text: 'Opens from the match’s profile, with the listing in context.' },
            { x: 40, y: 66, title: 'The practical details', text: 'Rent, bills and how they’d be split, settled in the chat.' },
          ],
          caption: 'The chat, and Create a Quick Post for students who would rather be found.',
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [S.splash, S.gender, S.living, S.visitors, S.location, S.filter],
          caption: 'Splash, gender, living situation, visitors, location and filters.',
        },
      ],
    },
    {
      label: 'Design system',
      blocks: [
        {
          kind: 'feature',
          flip: true,
          image: photo(s, 'photo-reader', 1600, 2400, [900, 1600], 'A student holding a phone showing the Homiez home screen and a match card.'),
          label: 'Design system',
          title: 'Calm, warm *and easy to use.*',
          text: 'A calm, trustworthy navy and a warm orange, on a soft background that keeps the focus on people. Sora gives it a modern, friendly voice that suits students.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Primary', hex: '#003257', role: 'Calm and trustworthy: helps students feel safe choosing roommates' },
            { name: 'Secondary', hex: '#E29000', role: 'Bold and warm: highlights key actions' },
            { name: 'Background', hex: '#F5F6F6', role: 'Soft and low-contrast: keeps the focus on content' },
            { name: 'Interface blue', hex: '#0695FF', role: 'Buttons and selected states in the screens' },
          ],
          type: { family: 'Sora', text: 'Modern, friendly and very readable. Regular, medium, semibold and bold, from H1 down to captions.' },
        },
        {
          kind: 'video',
          slot: 'homiez/prototype',
          still: img(s, 'hero-dark', 1500, 1125, [900, 1500], 'A Homiez profile on an iPhone, set on dark sand.'),
          stillCaption: 'A Homiez profile.',
        },
      ],
    },
  ],
  closing: 'Homiez matches students on lifestyle, budget and location, so finding a compatible roommate happens without the chaos or the guesswork.',
  credits: [
    { what: 'Two students in a shared room (opening)', source: 'Ketut Subiyanto, Pexels photo 4907444', url: 'https://www.pexels.com/photo/4907444/', licence: 'Pexels licence' },
    { what: 'Friends holding a box', source: 'RDNE Stock project, Pexels photo 7464498', url: 'https://www.pexels.com/photo/7464498/', licence: 'Pexels licence' },
    { what: 'The phone in a student’s hands', source: 'Pexels photo 6203792, with the Homiez screen mapped in (from the Aurel Studio record)', url: 'https://www.pexels.com/photo/6203792/', licence: 'Pexels licence' },
  ],
};
