import { img, photo, type CaseStudy } from './types';

/*
  SureSay: from Aurel/web/src/content/studio/suresay.ts (the SureSay Figma case study and Behance
  presentation). Flag kept from the record: the original personas give conflicting names, ages,
  locations and pronouns between their card and story, so they are presented by role, keeping
  only the details that agree (Pelumi's decision).

  Art direction: proof. Shoppers with their bags and a printed slip in hand (Pexels, credited
  below) carry the real review cards, so the page is about the moment someone decides whether to
  believe a review.
*/

const s = 'suresay';
const phone = (name: string, alt: string) => img(s, name, 960, 1963, [480, 960], alt);
const px = (name: string, h: number, alt: string) => photo(s, name, 2600, h, [800, 1400, 2000, 2600], alt);

const S = {
  home: phone('home', 'SureSay home: a welcome, categories (Electronics, Food, Clothing, Health), recent reviews with ratings and trending reviews.'),
  reviews: phone('reviews', 'The Reviews tab: recent reviews with verified badges and ratings, then a top pick for Light Electronics with product photos and a Leave a review field.'),
  comments: phone('comments', 'Comments open over a review: replies from other users and a reply from the business, each with upvotes, downvotes and comment counts.'),
  bookmarkFlag: phone('bookmark-flag', 'The options sheet on the home screen: Bookmark and Flag Reviews.'),
  write: phone('write-review', 'Write a Review: business name, category, a five-star rating, a summary of the experience and an Add Photos option.'),
  addPhoto: phone('add-photo', 'Write a Review, completed, with a prompt beneath: reviews with pictures are three times more trustworthy, so add one.'),
  thanks: phone('thank-you', 'Thank you for your review: the review is being processed and checked by the AI system, with an Upload Receipt button.'),
  receipt: phone('upload-receipt', 'Upload Receipt: a photo of a shop receipt attached to confirm the purchase and earn the Verified Buyer badge.'),
  status: phone('review-status', 'View Review Status: a list of reviews, each marked Successful, Pending or Rejected.'),
  rejected: phone('review-rejected', 'A rejected review: the explanation that it couldn’t be verified, and a Resend Review button.'),
  onboardInfluencers: phone('onboard-influencers', 'Onboarding: “See Influencers’ Reviews”, with an illustration of review cards and a Next button.'),
  onboardTrack: phone('onboard-track', 'Onboarding: “Write & Track Reviews”, with an illustration of a person beside a chart.'),
  signup: phone('signup', 'Sign up: email, username, password and confirm password, with social sign-in options.'),
  business: phone('business', 'A business page for Elite Bite Group: rating summary, a Write a review button and the latest reviews.'),
  profile: phone('profile', 'Profile: bookmarks, review overview, settings, dark mode, FAQs and log out, with Create a business account.'),
  addBusiness: phone('add-business', 'Write a Review with the business search open, suggesting matching businesses as the user types.'),
};

const UI = {
  review: img(s, 'ui-review', 748, 380, [374, 748], 'A SureSay review card: Flyfy Fitness with a verified badge, the start of a review by Pelumi O. and a three-star rating.'),
  pick: img(s, 'ui-pick', 802, 706, [401, 802], 'A SureSay top pick: Light Electronics with a verified badge, a review and three product photos.'),
};

export const suresay: CaseStudy = {
  slug: s,
  name: 'SureSay',
  category: 'Product design',
  description: 'SureSay: a Nigerian reviews app built around trust, with verified buyers, photo reviews, comments, voting and flagging. A product design case study.',
  theme: {
    paper: '#F4F5FA',
    ink: '#2E3360',
    accent: '#04A87F',
    deep: '#1E2148',
    onDeep: '#E9EBF5',
    soft: '#E9EBF5',
    display: { family: 'Manrope', weight: 800, tracking: '-0.05em' },
    fonts: 'Manrope:wght@500;700;800',
  },
  hero: {
    layout: 'photo',
    title: 'Reviews you can *actually trust.*',
    lead: 'A Nigerian app for authentic reviews: verified, shown with photos, and open to the community, so people can decide where to spend their money.',
    image: px('px-couch', 1464, 'A woman on a sofa beside bright shopping bags, smiling at her phone with a bank card in her other hand.'),
    focus: '30% 50%',
    layers: [
      { image: UI.review, x: 71, y: 8, w: 22, mx: 6, my: 8, mw: 70, speed: 0.6 },
      { image: UI.pick, x: 78, y: 44, w: 17, wide: true, speed: 1 },
    ],
    facts: [
      ['Role', 'Design strategy, research, personas, IA, user flow, wireframes, logo and visual design'],
      ['Platform', 'Mobile app'],
      ['Audience', 'Shoppers and local businesses'],
      ['Tools', 'Figma, Miro, Microsoft Excel'],
    ],
  },
  chapters: [
    {
      label: 'Overview',
      blocks: [
        {
          kind: 'opener',
          label: 'Overview',
          title: 'Plenty of reviews. *Not much trust.*',
          text: 'Shopping online or visiting local businesses in Nigeria can be tricky. Reviews are often unreliable, and some influencers recommend products that don’t live up to the hype, so it is hard to know who to trust.',
        },
        {
          kind: 'feature',
          image: photo(s, 'photo-shopper', 1800, 1200, [900, 1800], 'A smiling woman walking with shopping bags in both hands.'),
          title: 'What would make a review *worth believing?*',
          text: 'Fabricated, biased and paid-for reviews make a product or a business hard to judge. Without credible information decisions turn into guesswork and money gets wasted. SureSay is a reviews app designed around that question: verified reviews, clear influencer transparency, personalised content, and trust that grows through community feedback.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Hard to judge', text: 'Little trustworthy information online makes product quality, service and reliability hard to assess.' },
            { title: 'Unreliable reviews', text: 'Fabricated or biased reviews mislead customers and hide flaws.' },
            { title: 'Fake influencer reviews', text: 'Some influencers endorse products that don’t meet expectations.' },
            { title: 'Difficult decisions', text: 'Without credible reviews, choices are uncertain and purchases disappoint.' },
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
          title: 'What makes a review *believable?*',
          text: 'Interviews explored how people use reviews and what earns their trust. A short yes/no survey then measured how much the key ideas mattered.',
        },
        {
          kind: 'survey',
          questions: [
            { q: 'Do you trust reviews more if they include photos of the product?', results: [['Yes', 67], ['No', 33]] },
            { q: 'Would you find it helpful to be able to comment on reviews for further discussion?', results: [['Yes', 60], ['No', 40]] },
            { q: 'Do you think a verified badge makes a review more trustworthy?', results: [['Yes', 80], ['No', 20]] },
            { q: 'Would you use a flagging system to report inappropriate reviews?', results: [['Yes', 76], ['No', 24]] },
            { q: 'Do you prefer seeing upvotes and downvotes on reviews to indicate helpfulness?', results: [['Yes', 62], ['No', 38]] },
          ],
          note: 'Share of survey respondents.',
        },
      ],
    },
    {
      label: 'Analysis',
      blocks: [
        {
          kind: 'opener',
          label: 'Competitive analysis',
          title: 'No one did *all of it.*',
          text: 'Seven review platforms, compared on the features the research pointed to. None combined them, and none offered review downvotes or bookmarks.',
        },
        {
          kind: 'table',
          columns: ['Comments', 'Flagging', 'Verified badges', 'Photo uploads', 'Upvotes', 'Downvotes', 'Bookmark'],
          rows: [
            { name: 'Trustpilot', cells: [false, true, true, true, false, false, false] },
            { name: 'Feffo', cells: [false, true, true, true, false, false, false] },
            { name: 'Capterra', cells: [false, true, false, true, false, false, false] },
            { name: 'Yelp', cells: [true, true, false, true, true, false, false] },
            { name: 'Amazon Reviews', cells: [true, true, true, true, true, false, false] },
            { name: 'Zomato', cells: [false, true, false, true, true, false, false] },
            { name: 'Google Review', cells: [false, true, true, true, true, false, false] },
          ],
        },
        {
          kind: 'personas',
          personas: [
            {
              name: 'The freelancer',
              meta: 'Reviewer and shopper · freelance graphic designer',
              background: 'Creates marketing visuals and branding for clients and relies on online reviews to choose tools and services. Misleading reviews have let them down before.',
              goals: ['Find genuine reviews to avoid wasting money on poor-quality products', 'Share experiences that help others decide', 'Join discussions about products they care about'],
              pains: ['Fake or unverified reviews', 'No trust in reviews without verified badges or photos', 'Inappropriate reviews that aren’t flagged quickly'],
            },
            {
              name: 'The business owner',
              meta: 'Business owner and lifestyle blogger',
              background: 'Writes about travel, food and gadgets, relies heavily on online reviews, and is frustrated by fake and incomplete ones, both as a buyer and as a business.',
              goals: ['Improve the business’s reputation by encouraging genuine reviews', 'Understand customer concerns through comments and flagged reviews', 'Highlight helpful feedback through upvotes and downvotes'],
              pains: ['Fake reviews harming the business’s credibility', 'Managing inappropriate or harmful reviews', 'Platforms that don’t allow direct engagement with reviewers'],
            },
          ],
        },
      ],
    },
    {
      label: 'The approach',
      ground: 'soft',
      blocks: [
        {
          kind: 'opener',
          label: 'The approach',
          title: 'Six ways to make a review *worth believing.*',
          text: 'A reliable, easy review platform that builds trust through verification, photos, comments, voting and flagging, so people can decide with confidence and businesses are held to account.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Verified customer reviews', text: 'Upload a receipt, and once it’s approved, earn the Verified Buyer badge.' },
            { title: 'AI-powered review checks', text: 'Reviews are analysed for signs of fakery, such as language patterns and timing, before they are published.' },
            { title: 'Photos of what was bought', text: 'Reviews can include photos of the product, as visual proof.' },
            { title: 'Comments on reviews', text: 'Ask a question or add an experience, and learn how a review holds up.' },
            { title: 'Upvotes and downvotes', text: 'The community surfaces the most helpful, relevant reviews.' },
            { title: 'Flagging', text: 'Suspicious reviews can be flagged for review, so only genuine feedback stays.' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            img(s, 'ia', 2000, 1820, [1000, 2000], 'SureSay information architecture: Home, Search, Review and Profile, each with its pages, and a Business Profile branch with Manage Reviews, Business Insights and Feedback.'),
            img(s, 'flowchart', 2000, 1148, [1000, 2000], 'The review flowchart: explore reviews, interact with them, write a review, upload a receipt, check the status, and resubmit if rejected.'),
          ],
          captions: ['Information architecture: four tabs, and a business profile for the other side of every review.', 'The review flow, including what happens when a review is rejected.'],
        },
        {
          kind: 'compare',
          before: img(s, 'wire-home', 393, 852, [393], 'Wireframe of the home screen: categories, recent reviews and trending reviews as grey blocks.'),
          after: S.home,
          labels: ['Wireframe', 'Designed'],
          caption: 'The home screen as a paper wireframe and as designed.',
        },
      ],
    },
    {
      label: 'The experience',
      blocks: [
        {
          kind: 'scene',
          label: 'The experience',
          title: 'Following one review, *from doubt to verified.*',
          text: 'The screens follow a shopper, Mrs. Ayo, who has been burned by fake reviews before, from reading reviews to writing a verified one of her own.',
          photo: px('px-street', 1462, 'A smiling woman on a city street, shopping bag on her shoulder, talking on her phone.'),
          focus: '60% 40%',
          layers: [{ image: UI.review, x: 6, y: 58, w: 34, mx: 6, my: 62, mw: 80, speed: 0.8 }],
        },
        {
          kind: 'sequence',
          steps: [
            { image: S.reviews, label: 'Transparency', title: 'Reviews that answer back.', text: 'Reviews show who wrote them, a verified badge and photos.', ground: '#F4F5FA', ink: '#2E3360' },
            { image: S.comments, label: 'Questions', title: 'Ask the people who bought it.', text: 'When she’s unsure, Mrs. Ayo asks in the comments. More upvotes signal a shared truth; a downvote filters out what doesn’t add value.', ground: '#E6F8F2', ink: '#2E3360' },
            { image: S.bookmarkFlag, label: 'Community', title: 'Keep what helps, flag what doesn’t.', text: 'Any review can be bookmarked for later or flagged. Flagged reviews are checked against community guidelines.', ground: '#FFF7CC', ink: '#2E3360' },
            { image: S.addPhoto, label: 'Credibility', title: 'A review with proof.', text: 'Writing a review asks for the business, a category, a rating and a summary, and a gentle prompt suggests adding a photo.', ground: '#E9EBF5', ink: '#2E3360' },
            { image: S.receipt, label: 'Authenticity', title: 'Verified, not just posted.', text: 'After submitting she uploads her receipt. Once it’s approved, the Verified Buyer badge marks her review as coming from a real customer.', ground: '#1E2148', ink: '#E9EBF5' },
          ],
        },
        {
          kind: 'feature',
          flip: true,
          image: px('px-receipt', 3900, 'A hand holding a printed slip above brown paper bags.'),
          label: 'Review status',
          title: 'Always know *where your review stands.*',
          text: 'A status tracker shows what happens after submission. The AI system checks each review first; anything it flags as suspicious can be resubmitted for a manual check by the team.',
        },
        {
          kind: 'annotated',
          image: S.status,
          side: [S.rejected],
          marks: [
            { x: 82, y: 20, title: 'Successful', text: 'Verified and published.' },
            { x: 78, y: 32, title: 'Pending', text: 'Still being checked.' },
            { x: 78, y: 68, title: 'Rejected', text: 'Couldn’t be verified: the reason is shown, with a way to resend the review.' },
          ],
          caption: 'View Review Status, and a rejected review with the option to resend.',
        },
        {
          kind: 'bleed',
          image: photo(s, 'photo-office', 2000, 1334, [900, 1600, 2000], 'The SureSay reviews screen on a phone held in an office.'),
          caption: 'Reviews on SureSay: shown with photos, and checked before they count.',
        },
        {
          kind: 'gallery',
          layout: 'phones',
          images: [S.onboardInfluencers, S.onboardTrack, S.signup, S.business, S.profile, S.addBusiness],
          caption: 'Onboarding, sign-up, a business page, the profile and choosing a business to review.',
        },
      ],
    },
    {
      label: 'Identity',
      ground: 'deep',
      blocks: [
        {
          kind: 'feature',
          image: img(s, 'logo', 1024, 1024, [512, 1024], 'The SureSay logo: a navy speech bubble with three stars and a mint tick, above the SureSay wordmark.'),
          label: 'Visual identity',
          title: 'Calm, credible, *clear.*',
          text: 'The logo puts the idea in one mark: a speech bubble for the review, stars for the rating, and a tick for verification. A deep navy carries the trust; a fresh mint marks what’s verified.',
        },
        {
          kind: 'palette',
          colours: [
            { name: 'SureSay navy', hex: '#2E3360', role: 'Logo, text and primary buttons' },
            { name: 'Mint', hex: '#04C192', role: 'Logo tick and wordmark' },
            { name: 'Rating red', hex: '#FF5252', role: 'Star ratings' },
            { name: 'Yellow', hex: '#FFE200', role: 'Business avatars and categories' },
            { name: 'Blue', hex: '#558CE6', role: 'Business avatars' },
          ],
        },
        {
          kind: 'video',
          slot: 'suresay/prototype',
        },
      ],
    },
  ],
  closing: 'SureSay brings verification, photos, comments, voting and flagging into one review platform, so shoppers can trust what they read and businesses earn the reputation they deserve.',
  credits: [
    { what: 'Shopper on a sofa with her bags (opening)', source: 'Kindel Media, Pexels photo 7007191', url: 'https://www.pexels.com/photo/7007191/', licence: 'Pexels licence' },
    { what: 'Shopper on her phone in the street', source: 'Vitaly Gariev, Pexels photo 36765208', url: 'https://www.pexels.com/photo/36765208/', licence: 'Pexels licence' },
    { what: 'A printed slip over paper bags', source: 'Mizuno K, Pexels photo 13431686', url: 'https://www.pexels.com/photo/13431686/', licence: 'Pexels licence' },
    { what: 'Walking with shopping bags; the phone in an office', source: 'Pexels photos (the second with the SureSay screen mapped in), from the Aurel Studio record', licence: 'Pexels licence' },
  ],
};
