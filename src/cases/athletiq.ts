import { img, photo, type CaseStudy } from './types';

/*
  AthletiQ: from Aurel/web/src/content/studio/athletiq.ts (the AthletiQ Figma case study and
  Behance presentation). A self-initiated project. Flags kept from the record: the screen
  narratives are aligned with the persona, Liam Carter, 28, a marketing executive (Pelumi's
  decision); the sign-up screen names another product, so it is not shown; the palette has no
  published hex values, so its colours are sampled from the guide.

  Art direction: one day. The reel follows Liam's day, morning run to evening plan, through
  photographs of the moments the app is for (Pexels, credited below), each carrying the piece of
  the interface he would use then. The photographs set the scene; they are not of Liam. The persona's portrait (also Pexels) stands
  in for him, and its caption says so.
*/

const s = 'athletiq';
const phone = (name: string, alt: string) => img(s, name, 960, 1963, [480, 960], alt);
const px = (name: string, alt: string) => photo(s, name, 2600, 1734, [800, 1400, 2000, 2600], alt);
const portrait = (name: string, alt: string) => photo(s, name, 2600, 3900, [800, 1400, 2000, 2600], alt);

const S = {
  splash: phone('splash', 'The AthletiQ splash screen: the wordmark in blue on a pale background.'),
  onboard1: phone('onboard-1', 'Onboarding: “Crush Your Fitness Goals, One Day at a Time”, showing the home screen, with Next.'),
  onboard2: phone('onboard-2', 'Onboarding: “Smart Meals That Match Your Goals”, showing the meal plan, with Get started.'),
  signin: phone('signin', 'Sign in: Google and Apple sign-in, email and password, and Forgot password.'),
  home: phone('home', 'Home: a streak count, today’s challenge to walk 10,000 steps with a progress ring at 7,540 of 9,000, quick stats for calories, meal plan, workouts and active time, and an overview chart.'),
  meal: phone('meal', 'Today’s meal: breakfast of oatmeal and berries, 320 kcal, and a grilled chicken wrap, 500 kcal, with Refresh.'),
  workouts: phone('workouts', 'Workouts: favourites such as push-ups and deadlifts, and recommended workouts with exercise counts and time estimates.'),
  schedule: phone('schedule', 'Schedules: an April calendar marking past activity, today’s schedule with checkboxes, and upcoming sessions, with New schedule.'),
};

const UI = {
  challenge: img(s, 'ui-challenge', 792, 554, [396, 792], 'Today’s Challenge on the AthletiQ home screen: walk 10,000 steps by the end of the day, with a progress ring at 7,540 of 9,000 steps.'),
  calories: img(s, 'ui-calories', 362, 148, [181, 362], 'The Calories quick stat: 2,300 kcal.'),
  breakfast: img(s, 'ui-breakfast', 762, 588, [381, 762], 'Breakfast in today’s meal plan: oatmeal and berries, 320 kcal.'),
};

export const athletiq: CaseStudy = {
  slug: s,
  name: 'AthletiQ',
  category: 'Product design',
  description: 'AthletiQ: a fitness app that keeps workouts, meals, schedules and progress in one place, so staying consistent gets easier. A self-initiated product design case study.',
  theme: {
    paper: '#F6F4F0',
    ink: '#1E2A33',
    accent: '#0B74B7',
    deep: '#16232D',
    onDeep: '#E3EFF7',
    soft: '#E3EFF7',
    display: { family: 'Poppins', weight: 600, tracking: '-0.045em' },
    fonts: 'Poppins:wght@500;600;700',
  },
  hero: {
    layout: 'photo',
    title: 'Discipline builds results. *AthletiQ keeps you on track.*',
    lead: 'Fitness, meals and progress in one place, for everyone from casual movers to serious athletes.',
    image: px('px-city', 'A man running along a city waterfront path in the morning, towers and palms behind him.'),
    focus: '40% 50%',
    layers: [
      { image: UI.challenge, x: 72, y: 9, w: 21, mx: 8, my: 8, mw: 64, speed: 0.6 },
      { image: UI.calories, x: 82, y: 54, w: 11, wide: true, speed: 1 },
    ],
    facts: [
      ['Role', 'User research, flow mapping, wireframing, UI design, prototyping'],
      ['Platform', 'Mobile app'],
      ['Tools', 'Figma, Miro, Photoshop, Google Forms'],
      ['Typeface', 'Poppins'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'Staying fit isn’t the hard part. *Staying consistent is.*',
          text: 'Most people start strong and lose momentum, because fitness feels scattered: workouts in one app, meal plans in another, and progress tracking somewhere else, if at all. Without structure, motivation fades. Without motivation, goals get lost.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Progress tracking', text: 'Monitoring steps, with a daily goal and challenge.' },
            { title: 'Targeted workouts', text: 'Workouts for specific muscle groups.' },
            { title: 'Meal plans', text: 'Tailored to each user’s goals.' },
            { title: 'Daily schedules', text: 'For staying organised.' },
            { title: 'Streaks', text: 'To boost motivation.' },
          ],
        },
        {
          kind: 'bleed',
          image: photo(s, 'photo-hand', 2000, 1483, [900, 1600, 2000], 'The AthletiQ home screen on an iPhone held in an office.'),
          caption: 'Home: today’s challenge, quick stats and the week at a glance.',
        },
      ],
    },
    {
      label: 'Research',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Qualitative research',
          title: 'What *five people* told us.',
          text: 'One-on-one interviews over chat and voice, with people aged 20 to 35 at mixed fitness levels: two athletes and three casual users.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Seamless progress', text: 'Users want a seamless way to stay updated on progress without overwhelming navigation.' },
            { title: 'Ready-to-go workouts', text: 'There’s a need for tailored, ready-to-go workout suggestions.' },
            { title: 'Visible progress', text: 'Motivation is strongly tied to visible progress and consistency indicators like streaks and daily rings.' },
            { title: 'Dynamic meals', text: 'Users prefer dynamic meal suggestions based on activity and fitness goals.' },
          ],
        },
        {
          kind: 'profile',
          image: portrait('px-liam', 'A man in his late twenties in a short-sleeved shirt, sitting at his desk by a window with a laptop open, smiling.'),
          focus: '50% 64%',
          name: 'Liam Carter',
          facts: [
            ['Age', '28'],
            ['Occupation', 'Marketing executive'],
            ['Works at', 'A fast-paced tech startup, full-time'],
            ['Outside work', 'Hiking at weekends, and the gym'],
          ],
          lede: 'He wants to get back in shape and build healthier habits, *without it feeling like another task.*',
          story: 'Work often means long hours at a desk, and over the past year Liam has lost consistency with fitness and meal planning. He wants his energy back.',
          goals: ['Stay consistent with workouts and meals', 'Track progress easily, for workouts and meals', 'Fit fitness and meal planning into a busy schedule'],
          pains: ['Overwhelmed by complex meal planning', 'A lack of flexibility in fitness apps', 'Difficulty tracking both meals and workouts seamlessly'],
          motivations: {
            title: 'What motivates him',
            items: ['Small wins.', 'The flexibility to adjust workouts and meals to his preferences.', 'A manageable routine.'],
          },
          caption: 'Liam is a persona; the photograph stands in for him.',
        },
        {
          kind: 'statement',
          text: 'Celebrate small wins. *Keep it flexible. Keep it simple.*',
        },
      ],
    },
    {
      label: 'A day',
      blocks: [
        {
          kind: 'opener',
          label: 'A day with AthletiQ',
          title: 'From morning check-in *to tomorrow’s plan.*',
          text: 'The four main tabs, following Liam through a day.',
        },
        {
          kind: 'reel',
          slides: [
            {
              image: px('px-park', 'A man running through a park in the morning.'),
              focus: '30% 50%',
              label: 'Home',
              title: 'Organised, motivated *and ready.*',
              text: 'Every morning Liam sees his step ring and his streak climbing. Today’s goals are right there: more steps, calories to burn, one workout left.',
              layer: { image: UI.challenge, side: 'right' },
            },
            {
              image: px('px-gym', 'A man in a gym drinking from a bottle while checking his phone.'),
              focus: '40% 50%',
              label: 'Workouts',
              title: 'Not sure what to do? *AthletiQ is.*',
              text: 'Favourites sit at the top for one-tap access. Recommended workouts each show a time estimate, so he picks one and starts without overthinking.',
            },
            {
              image: px('px-meal', 'Hands slicing a cucumber on a wooden board.'),
              focus: '55% 50%',
              label: 'Meal plan',
              title: 'Flexible, *not forced.*',
              text: 'Breakfast, lunch, dinner and snacks, based on his goals. Not feeling today’s lunch? Refresh suggests a new healthy option.',
              layer: { image: UI.breakfast, side: 'right' },
            },
            {
              image: px('px-plan', 'A man at a desk in the evening, writing on a tablet beside his laptop.'),
              focus: '35% 50%',
              label: 'Schedule',
              title: 'Accountable, *day after day.*',
              text: 'In the evening the calendar marks every day he stayed consistent. For the week ahead he adds a workout and a meal-prep reminder.',
            },
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [S.home, S.workouts, S.meal, S.schedule],
          caption: 'Home, workouts, today’s meal and the schedule.',
        },
      ],
    },
    {
      label: 'Getting started',
      ground: 'soft',
      blocks: [
        {
          kind: 'gallery',
          layout: 'track',
          images: [S.splash, S.onboard1, S.onboard2, S.signin, S.home, S.workouts],
          captions: ['Splash.', 'Crush your fitness goals.', 'Smart meals.', 'Sign in.', 'Home.', 'Workouts.'],
        },
        {
          kind: 'feature',
          flip: true,
          image: img(s, 'desktop', 1600, 1200, [900, 1600], 'An AthletiQ dashboard on a MacBook, set on a dark stone pedestal.'),
          label: 'Typography and colour',
          title: 'Energetic, *and easy to read.*',
          text: 'A strong blue for progress and actions, a slate grey and a warm off-white. Poppins in semibold and regular, from H1 down to captions.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Blue', hex: '#0B74B7', role: 'Primary: challenges, progress and actions' },
            { name: 'Slate', hex: '#57656E', role: 'Secondary text and detail' },
            { name: 'Off-white', hex: '#F6F4F0', role: 'Backgrounds' },
          ],
          note: 'The guide publishes no hex values; these are sampled from it.',
          type: { family: 'Poppins', text: 'Semibold and regular, across H1–H4, three title sizes, body and caption.' },
        },
        {
          kind: 'video',
          slot: 'athletiq/prototype',
        },
      ],
    },
  ],
  closing: 'AthletiQ keeps workouts, meals, schedules and progress in one place, so staying on track feels less like a task.',
  credits: [
    { what: 'Running by the waterfront (opening)', source: 'Ketut Subiyanto, Pexels photo 4803903', url: 'https://www.pexels.com/photo/4803903/', licence: 'Pexels licence' },
    { what: 'The persona portrait', source: 'RDNE Stock project, Pexels photo 10376026', url: 'https://www.pexels.com/photo/10376026/', licence: 'Pexels licence' },
    { what: 'Running in a park', source: 'Ketut Subiyanto, Pexels photo 4719916', url: 'https://www.pexels.com/photo/4719916/', licence: 'Pexels licence' },
    { what: 'In the gym with a phone', source: 'Ketut Subiyanto, Pexels photo 4720516', url: 'https://www.pexels.com/photo/4720516/', licence: 'Pexels licence' },
    { what: 'Slicing vegetables', source: 'RDNE Stock project, Pexels photo 10432860', url: 'https://www.pexels.com/photo/10432860/', licence: 'Pexels licence' },
    { what: 'Planning at a desk', source: 'kaboompics, Pexels photo 6334234', url: 'https://www.pexels.com/photo/6334234/', licence: 'Pexels licence' },
    { what: 'The home screen in an office', source: 'A Pexels photo with the AthletiQ screen mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
