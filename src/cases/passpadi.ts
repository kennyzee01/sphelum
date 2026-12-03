import { img, photo, type CaseStudy } from './types';

/*
  Passpadi: from Aurel/web/src/content/studio/passpadi.ts (the Passpadi Figma case study and
  Behance presentation). Flag kept from the record: the design-decision slides cite 68% and 64%
  where the research insights slide says 72% and 65%; the insight figures are used throughout
  (Pelumi's decision). The outcome is qualitative in the source and stays that way.

  Art direction: exam season. Revision at a desk and a real exam hall (Pexels, credited below)
  carry pieces of the Passpadi interface; the brand applications run as a reel of their own.
*/

const s = 'passpadi';
const phone = (name: string, alt: string) => img(s, name, 960, 1963, [480, 960], alt);
const brand = (name: string, alt: string) => photo(s, name, 1500, 1125, [900, 1500], alt);
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const S = {
  home: phone('home', 'The Passpadi home screen: a greeting for Daniel Adams, two Quick Actions cards (Turn Docs into Smart Questions and Stuck? Snap It, Solve It) and a list of recent quizzes with scores.'),
  quiz: phone('quiz', 'A timed quiz: question 2 of 20, “What is the primary function of chlorophyll in photosynthesis?”, with four options, a countdown and question numbers below.'),
  explain: phone('explain', 'A snapped handwritten question with its answer, 500, and an in-depth explanation underneath, with Regenerate.'),
  note: phone('study-note', 'Bio 101: an uploaded handwritten note above a Study note / Questions switch, a chapter summary, and Take CBT.'),
  onboardCompanion: phone('onboard-companion', 'Onboarding: “Your AI Study Companion & Examiner App”, with Get started.'),
  onboardSnap: phone('onboard-snap', 'Onboarding: “Scan Any Problem. Learn How to Solve It”, with an equation card and a camera button.'),
  paywall: phone('paywall', 'An upgrade sheet over a quiz: three days of PassGPT free, “Enjoy the Uninterrupted Accurate Answers” and Upgrade now.'),
  before: phone('home-before', 'The first home screen: a single feature banner, Turn Docs into Smart Questions with Upload Document, above recent quizzes.'),
  after: phone('home-after', 'The revised home screen: both Quick Actions shown side by side as cards above recent quizzes.'),
};

/* Pieces of the interface, cut from the screens above. */
const UI = {
  docs: img(s, 'ui-docs', 376, 376, [188, 376], 'The Turn Docs into Smart Questions card from the Passpadi home screen, with Upload Document.'),
  snap: img(s, 'ui-snap', 376, 376, [188, 376], 'The Stuck? Snap It, Solve It card from the Passpadi home screen, with Scan Problem Now.'),
  question: img(s, 'ui-question', 792, 614, [396, 792], 'A Passpadi quiz card: Question 2/20, “What is the primary function of chlorophyll in photosynthesis?”'),
};

export const passpadi: CaseStudy = {
  slug: s,
  name: 'Passpadi',
  category: 'Product design',
  description: 'Passpadi: an AI study companion that turns notes into quizzes, explains tough questions step by step and simulates real exams. A product design case study.',
  theme: {
    paper: '#FAF7F8',
    ink: '#2D000B',
    accent: '#FE134D',
    deep: '#2D000B',
    onDeep: '#FFE7ED',
    soft: '#FFE7ED',
    display: { family: 'Plus Jakarta Sans', weight: 800, tracking: '-0.05em' },
    fonts: 'Plus+Jakarta+Sans:wght@500;700;800',
  },
  hero: {
    layout: 'photo',
    title: 'Notes in. *Exam-ready* out.',
    lead: 'An AI study companion and exam-practice app: notes become quizzes, a photo of a question returns a step-by-step solution, and an exam mode brings the pressure of the real thing.',
    image: px('px-notes', 1734, 'A student in earphones highlighting a printed page, a tablet beside the notes.'),
    focus: '40% 50%',
    layers: [
      { image: UI.docs, x: 69, y: 9, w: 11.5, mx: 8, my: 8, mw: 40, speed: 0.6 },
      { image: UI.snap, x: 83, y: 24, w: 11.5, mx: 52, my: 16, mw: 40, speed: 1 },
    ],
    facts: [
      ['Client', 'Passpadi'],
      ['Role', 'Product design, UI/UX'],
      ['Platform', 'Mobile app'],
      ['Typeface', 'Plus Jakarta Sans'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'A study buddy *built for exams.*',
          text: 'Students face bulky textbooks, piles of notes and exam pressure, often with no one to help when they get stuck. Reading alone doesn’t prepare them for real test conditions.',
        },
        {
          kind: 'prose',
          title: 'Like a pocket-sized *tutor.*',
          body: [
            'Passpadi makes studying simpler. Notes become quizzes and summaries, a photo of a question returns a step-by-step solution, and an exam mode brings the timed pressure of the real thing.',
            'It is for secondary school students preparing for WAEC, NECO and JAMB, university and college students with bulky lecture notes, and self-learners working from textbooks and PDFs.',
          ],
          facts: [
            ['Process', 'Research, define, ideation, design and prototyping, testing and iteration'],
            ['Audience', 'Secondary school students, university and college students, self-learners'],
          ],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [S.home, S.quiz, S.explain],
          caption: 'Home, a timed quiz and a step-by-step explanation.',
        },
      ],
    },
    {
      label: 'The problem',
      ground: 'deep',
      blocks: [
        {
          kind: 'feature',
          image: px('px-night', 3466, 'A student reading late at a desk lit by a lamp, a notebook and a tablet open in front of him.'),
          label: 'The problem',
          title: 'Studying feels overwhelming. *Reading alone isn’t enough.*',
          text: 'Passpadi’s CEO, Adeyanju Isreal, set out the struggles students face every day: textbooks too long and too dense, so many notes that revision turns stressful, tough questions with no one to ask, and no way to break their material into smaller, testable parts.',
        },
        {
          kind: 'statement',
          text: 'What students wanted: something *simple, instant and reliable.*',
        },
      ],
    },
    {
      label: 'Research',
      blocks: [
        {
          kind: 'opener',
          label: 'Research',
          title: 'What *25 students* told us.',
          text: 'Interviews and surveys with 25 students across secondary and tertiary levels, about their study habits, their struggles and what they expect from a study app. Alongside them, a review of Gauth and Photomath: both solve problems instantly, but neither prepares students for exams or turns their notes into practice questions.',
        },
        {
          kind: 'survey',
          questions: [
            { q: 'Don’t know how to break their notes into smaller, testable parts', results: [['Of students surveyed', 80]] },
            { q: 'Skip revision because textbooks feel too long and confusing', results: [['Of students surveyed', 72]] },
            { q: 'Prefer simple, distraction-free apps that don’t overload them with features', results: [['Of students surveyed', 70]] },
            { q: 'Find it difficult to practise under real exam conditions', results: [['Of students surveyed', 65]] },
            { q: 'Get stuck on tough questions and waste time looking for solutions online', results: [['Of students surveyed', 58]] },
          ],
          note: 'Insights from research with 25 students.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Explain, don’t just answer', text: 'Students need step-by-step explanations, not just answers.' },
            { title: 'Notes into exams', text: 'They need a way to turn their notes into practice exams.' },
            { title: 'A companion', text: 'They want a tool that feels like a study companion.' },
          ],
        },
        {
          kind: 'personas',
          personas: [
            {
              name: 'Michael',
              meta: '27',
              image: img(s, 'persona-michael', 626, 626, [500, 626], 'Portrait of Michael, smiling with his arms crossed, against an orange wall.'),
              background: '“I just need to practise like it’s the real thing, not waste time flipping textbooks.”',
              goals: ['A tool to simulate exams, solve tough questions step by step and track his learning'],
              pains: ['Struggles to stay consistent with practice', 'Panics during exams because reading alone doesn’t prepare him for real test conditions'],
            },
            {
              name: 'Ada',
              meta: '20',
              image: img(s, 'persona-ada', 900, 1126, [500, 900], 'Portrait of Ada, in glasses and a green sweater, against a grey backdrop.'),
              background: '“If my notes could just turn into questions, I’d actually enjoy revising.”',
              goals: ['A way to break bulky notes into quizzes and summaries that make study less stressful'],
              pains: ['Piles of notes and handouts, but never knows how to revise effectively', 'Ends up cramming at the last minute and forgetting most things'],
            },
          ],
        },
      ],
    },
    {
      label: 'Decisions',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'Design decisions',
          title: 'Every feature *traces to an insight.*',
          text: 'Five decisions, each answering something students told us.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: S.home, label: '01 · 80% of students', title: 'Turn notes into questions, first.', text: 'Most students struggle to turn bulky notes into practice material, so this feature leads the home screen. Upload a document and Passpadi generates the quiz.', ground: '#FFE7ED', ink: '#2D000B' },
            { image: S.note, label: '02 · 72% of students', title: 'Summaries that get read.', text: 'Many students never finish their study materials before an exam. Summaries condense bulky content into bite-sized points, with a switch to questions on the same note.', ground: '#F4F4F4', ink: '#2D000B' },
            { image: S.quiz, label: '03 · 65% of students', title: 'Study Mode and Exam Mode.', text: 'Study Mode generates questions with instant answers and explanations. Exam Mode simulates a real CBT exam: timed, with results.', ground: '#FFD3DE', ink: '#2D000B' },
            { image: S.explain, label: '04 · 58% of students', title: 'Step-by-step, not just the answer.', text: 'Snap a question and Passpadi returns the answer with an in-depth explanation, so every answer becomes a teachable moment.', ground: '#2D000B', ink: '#FFE7ED' },
            { image: S.onboardSnap, label: '05 · 70% of students', title: 'A calm, minimal interface.', text: 'Cluttered apps made students feel overwhelmed. Simple navigation and a distraction-free layout give them a focused place to study.', ground: '#F4F4F4', ink: '#2D000B' },
          ],
        },
      ],
    },
    {
      label: 'Exam mode',
      blocks: [
        {
          kind: 'scene',
          label: 'Exam mode',
          title: 'Practise it *like the real thing.*',
          text: 'Exam Mode brings the countdown, the numbered questions and the results of a computer-based test, so the first time a student feels that pressure isn’t on the day.',
          photo: px('px-hall', 1734, 'Students sitting a written exam at desks in a bright classroom.'),
          focus: '50% 50%',
          layers: [{ image: UI.question, x: 60, y: 10, w: 34, mx: 8, my: 46, mw: 84, speed: 0.8 }],
        },
        {
          kind: 'feature',
          flip: true,
          image: img(s, 'ia', 1800, 1823, [1000, 1800], 'Information architecture: Passpadi branches to Home, Study and Profile. From Home, Snap Question leads to a step-by-step solution; Upload Document leads to Summarize Material, then Turn note to question; and View recent quiz.'),
          label: 'Structure',
          title: 'Three places, *two core actions.*',
          text: 'A simple, structured process, from the CEO’s challenge to a tested prototype. The information architecture keeps the app to Home, Study and Profile, with the two core actions one tap from home.',
        },
        {
          kind: 'compare',
          before: S.before,
          after: S.after,
          labels: ['Before', 'After'],
          caption: 'Testing and iteration: the first home screen used a carousel that hid all but one feature. Cards show both up front, following the Law of Visibility: the more visible an option, the more likely it is used.',
        },
        {
          kind: 'bleed',
          image: photo(s, 'photo-desk', 2000, 1333, [900, 1600, 2000], 'A Passpadi quiz question on a phone held in both hands over a dark desk with a laptop and notebook.'),
          caption: 'Exam practice, one question at a time.',
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [
            img(s, 'angled-home', 1600, 1571, [900, 1600], 'The Passpadi home screen on an angled iPhone.'),
            img(s, 'angled-note', 1600, 1358, [900, 1600], 'The Bio 101 study note, with its summary and Take CBT, on an angled iPhone.'),
            img(s, 'angled-exam', 1600, 1571, [900, 1600], 'Customize Your Exam: number of questions, Exam Mode or Study Mode, and a time limit, with Generate.'),
            img(s, 'angled-explain', 1600, 1358, [900, 1600], 'Answer review: a quiz question with its in-depth explanation open beneath.'),
          ],
          captions: ['Home.', 'A study note.', 'Customising an exam.', 'Reviewing an answer.'],
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [S.onboardCompanion, S.onboardSnap, S.home, S.note, S.quiz, S.paywall],
          caption: 'Onboarding, home, a study note, a quiz and the PassGPT upgrade sheet.',
        },
      ],
    },
    {
      label: 'Identity',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Design system',
          title: 'Built for *consistency and clarity.*',
          text: 'A simple palette, with a distinct accent for each feature so students recognise what they are working on, type chosen for readability, and reusable quiz cards, buttons and progress trackers.',
        },
        {
          kind: 'reel',
          slides: [
            { image: brand('logo-print', 'The Passpadi mark, in white on a black print, on a white floor.'), label: 'The mark', title: 'The Passpadi *mark.*' },
            { image: brand('sign', 'The Passpadi mark and wordmark on a black lightbox sign against wood slats.'), label: 'Signage', title: 'On the *wall.*' },
            { image: brand('tape', 'A roll of black Passpadi tape printed with the wordmark.'), label: 'Tape', title: 'On the *roll.*' },
            { image: brand('tape-steps', 'Black tape printed with the mark, running down white steps.'), label: 'Pattern', title: 'Down the *steps.*' },
            { image: brand('frame', 'The mark in white on a red framed print.'), label: 'Print', title: 'In the *frame.*' },
          ],
        },
        {
          kind: 'palette',
          colours: [
            { name: 'Passpadi red', hex: '#FE134D', role: 'Primary: actions, progress and highlights' },
            { name: 'Deep maroon', hex: '#2D000B', role: 'Quiz cards and dark surfaces' },
            { name: 'Magenta', hex: '#D133B4', role: 'Turn Docs into Smart Questions' },
            { name: 'Blue', hex: '#3362D1', role: 'Stuck? Snap It, Solve It' },
            { name: 'Light grey', hex: '#F4F4F4', role: 'Backgrounds' },
          ],
          type: { family: 'Plus Jakarta Sans', text: 'Bold and regular, on a scale from 64 down to 12.' },
        },
      ],
    },
    {
      label: 'Outcome',
      blocks: [
        {
          kind: 'opener',
          label: 'Outcome',
          title: 'Studying that felt *faster and less stressful.*',
          text: 'Passpadi’s design turned bulky notes into quick quizzes, gave students flexible study and exam modes, and added step-by-step solutions to build understanding.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Students', text: 'Reported that studying felt faster and less stressful.' },
            { title: 'The client', text: 'Was excited about how the design solved real student pain points while keeping the experience simple.' },
          ],
        },
        {
          kind: 'video',
          slot: 'passpadi/prototype',
          still: img(s, 'lifestyle', 1500, 1125, [900, 1500], 'A Passpadi quiz on an iPhone, leaning against a blue chair.'),
          stillCaption: 'A Passpadi quiz.',
        },
      ],
    },
  ],
  closing: 'Passpadi turns the notes students already have into practice, explanations and exams, so they walk in prepared.',
  credits: [
    { what: 'Highlighting notes (opening)', source: 'Charlotte May, Pexels photo 5965889', url: 'https://www.pexels.com/photo/5965889/', licence: 'Pexels licence' },
    { what: 'Reading late at a desk', source: 'Oladimeji Ajegbile, Pexels photo 2325729', url: 'https://www.pexels.com/photo/2325729/', licence: 'Pexels licence' },
    { what: 'Students sitting an exam', source: 'Andy Barbour, Pexels photo 6683577', url: 'https://www.pexels.com/photo/6683577/', licence: 'Pexels licence' },
    { what: 'The quiz on a phone over a desk', source: 'A Pexels photo with the Passpadi screen mapped in (from the Aurel Studio record)', licence: 'Pexels licence' },
  ],
};
