import { img, photo, type CaseStudy } from './types';

/*
  Grouby: from Aurel/web/src/content/studio/grouby.ts (the Grouby Figma case study and Behance
  presentation). Survey figures are as published; the record gives no sample size and no
  outcomes, so neither appears here. The prototype video has a slot (media.ts, grouby/prototype); until it exists the Figma still stands in.

  Art direction: the human side of shopping. Lagos markets and supermarkets (Pexels, credited
  below) carry pieces of the real interface (ui-*.webp, cut from the Grouby screens), so the
  photograph and the product read as one picture rather than a phone pasted onto a stock photo.
*/

const s = 'grouby';
const phone = (name: string, alt: string) => img(s, name, 960, 1963, [480, 960], alt);

const P = {
  onboard1: phone('onboard-1', 'Buyer onboarding: a woman receiving a grocery bag, with the line “Skip the Market Rush, We’ve Got You!” and a Get started button.'),
  onboard2: phone('onboard-2', 'Buyer onboarding: a woman on her phone at home, with the line “Shop, Pay, Relax, It’s That Simple!” and a Get started button.'),
  home: phone('home', 'Buyer home: delivery location, grocery search, categories (Fruits, Meat, Vegetable), Reorder Groceries and All products.'),
  fruits: phone('fruits', 'The Fruits category: a two-column grid of fruit, each with price per kilo, a sold count and a basket button.'),
  product: phone('product', 'Product details for frozen fish: photo, price per kilo, size options, description and an Add to cart button.'),
  cart: phone('cart', 'The cart: four items with quantity steppers, a recommended personal shopper with rating and a Change shopper link, then Send for Confirmation.'),
  shopperProfile: phone('shopper-profile', 'A personal shopper’s profile: photo, experience, orders completed, rating and response time, followed by buyer reviews and a Select button.'),
  chat: phone('chat', 'The order chat: the buyer’s order and instructions, the shopper’s modified order with new prices, and Confirm, Renegotiate and Decline buttons.'),
  renegotiate: phone('renegotiate', 'The Renegotiate screen: an itemised table of quantity, price and extra price, with Edit price, “2 left”, subtotal, delivery fee and a Send button.'),
  tracking: phone('tracking', 'Order tracking: a map with the shopper’s route, the status Out for Delivery, the shopper’s name and rating and the items.'),
  shopperHome: phone('shopper-home', 'Shopper home: a new order request with Contact buyer and Accept order, and an overview of recent orders with their status.'),
  earnings: phone('shopper-earnings', 'Shopper home, Estimated Earnings tab: a ring chart of total earnings with the change on the previous day.'),
  idEmpty: phone('id-empty', 'Verify Your Identity: upload areas for the front and back of a national ID card.'),
  idFilled: phone('id-filled', 'Verify Your Identity with both sides of the ID card uploaded and the Continue button active.'),
  signup: phone('signup', 'Sign up: full name, email, password and phone number, with sign-in options for Google, Apple and Facebook.'),
  login: phone('login', 'Log in: email and password with sign-in options for Google, Apple and Facebook.'),
  loader: phone('loader', 'A personalised loading state: three Grouby basket icons and the line “Almost there… Setting up your account”.'),
};

/* Pieces of the interface, cut from the screens above. */
const UI = {
  fruits: img(s, 'ui-fruits', 832, 1854, [416, 832], 'The Grouby Fruits screen: oranges, pineapple, cucumber, pears, watermelon and apples, each with a price per kilo.'),
  orange: img(s, 'ui-orange', 381, 494, [190, 381], 'A Grouby product card: Fresh Orange, ₦5,000 per kilo, 500+ sold, with a basket button.'),
  shopper: img(s, 'ui-shopper', 797, 180, [398, 797], 'The recommended shopper in the cart: Darrell Steward, rated 4.7, with a Change shopper link.'),
  order: img(s, 'ui-order', 630, 496, [315, 630], 'An order message in the Grouby chat: order ID, two frozen fish and fresh tomatoes, a total of ₦48,000, awaiting confirmation.'),
  request: img(s, 'ui-request', 776, 374, [388, 776], 'A new order request on the shopper’s home: the buyer, the address, the order ID, the amount and the items, with Contact buyer and Accept order.'),
  delivery: img(s, 'ui-delivery', 848, 540, [424, 848], 'Order tracking: Out for Delivery, the shopper Courtney Henry rated 4.7, and the order of ₦50,000 for 21 items.'),
};

/* Photographs: Pexels, credited at the end. */
const F = {
  phone: photo(s, 'shop-phone', 2600, 1734, [800, 1400, 2000, 2600], 'A smiling woman in a denim jacket leaning on a shopping trolley in a supermarket, checking her phone.'),
  lagos: photo(s, 'shop-lagos', 2600, 1733, [800, 1400, 2000, 2600], 'A woman pushing a trolley down a bright supermarket aisle in Lagos.'),
  trade: photo(s, 'market-trade', 2600, 1734, [800, 1400, 2000, 2600], 'Two women in traditional dress handing greens across a stall at an outdoor market.'),
  street: photo(s, 'market-lagos', 2600, 1771, [800, 1400, 2000, 2600], 'A vendor arranging tomatoes and peppers at a Lagos street market, yellow buses behind her.'),
  basket: photo(s, 'shop-basket', 2600, 1733, [800, 1400, 2000, 2600], 'A woman laughing in a small shop aisle, an orange basket in her hand.'),
  man: photo(s, 'shop-man', 2600, 1735, [800, 1400, 2000, 2600], 'A man in a grocery shop holding a red basket, checking his phone.'),
  produce: photo(s, 'shop-produce', 2600, 1734, [800, 1400, 2000, 2600], 'A woman choosing oranges in a supermarket, a pineapple in her trolley.'),
  veg: photo(s, 'shop-veg', 2600, 1735, [800, 1400, 2000, 2600], 'A woman in a delicatessen checking the vegetables in her wicker basket.'),
};

export const grouby: CaseStudy = {
  slug: s,
  name: 'Grouby',
  category: 'Product design',
  description: 'Grouby: a grocery app that matches busy buyers with verified personal shoppers, with prices agreed before payment. A product design case study.',
  theme: {
    paper: '#FBFAF5',
    ink: '#1F2621',
    accent: '#1E9E54',
    deep: '#15231A',
    onDeep: '#EAF5EE',
    soft: '#E5F3EA',
    display: { family: 'Plus Jakarta Sans', weight: 800, tracking: '-0.05em' },
    fonts: 'Plus+Jakarta+Sans:wght@500;700;800',
  },
  hero: {
    layout: 'photo',
    title: 'Groceries, shopped by *someone you trust.*',
    lead: 'A personal shopper for the groceries you don’t have time to get. You choose what you want, a verified shopper buys it, and the two of you agree the price before you pay.',
    image: F.phone,
    focus: '30% 40%',
    layers: [
      { image: UI.fruits, x: 75, y: 7, w: 9.5, mx: 61, my: 10, mw: 33, speed: 0.5 },
      { image: UI.orange, x: 63, y: 12, w: 7.5, wide: true, speed: 1 },
    ],
    facts: [
      ['Role', 'Product design, UI/UX: research, personas, user flow, wireframes, UI'],
      ['Platform', 'Mobile app'],
      ['Users', 'Buyers and personal shoppers'],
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
          title: 'Someone to do the shopping, *on your terms.*',
          text: 'A buyer chooses what they want, a personal shopper gets it, and the two can talk about the price and agree on it before anything is paid.',
        },
        {
          kind: 'prose',
          title: 'One product, *two sides.*',
          body: [
            'That makes Grouby a two-sided product. The buyer needs to feel in control of what is bought and what it costs. The shopper needs clear instructions, a fair deal and a way to grow their income.',
            'The design follows both, from onboarding and ID verification to browsing, the cart, price negotiation, delivery tracking and the shopper’s earnings.',
          ],
          facts: [
            ['Scope', 'Onboarding, ID verification, browsing, cart, price negotiation, delivery tracking, shopper earnings'],
            ['Methods', 'Survey, personas, empathy map, sketches, wireframes, prototype'],
          ],
        },
        {
          kind: 'reel',
          slides: [
            {
              image: F.street,
              focus: '62% 50%',
              label: 'The market run',
              title: 'The market *run.*',
              text: 'Going to the market takes time and energy many people don’t have. Grouby starts from the people who would rather send someone they can trust.',
            },
            {
              image: F.lagos,
              focus: '30% 50%',
              label: 'Choose',
              title: 'Pick it the way *you would in the aisle.*',
              text: 'Every item shows its price per kilo and how many have sold, with the basket one tap away.',
              layer: { image: UI.orange, side: 'right' },
            },
            {
              image: F.trade,
              focus: '45% 50%',
              label: 'Agree the price',
              title: 'Haggle in the open, *before you pay.*',
              text: 'The order goes to the shopper as a message, and the two agree the price in the chat, in two rounds at most.',
              layer: { image: UI.order, side: 'right' },
            },
            {
              image: F.man,
              focus: '35% 50%',
              label: 'A verified shopper',
              title: 'Someone checked, *taking the order.*',
              text: 'Shoppers verify their ID once, then accept requests that show the buyer, the items and the amount.',
              layer: { image: UI.request, side: 'right' },
            },
            {
              image: F.basket,
              focus: '45% 40%',
              label: 'Delivered',
              title: 'Followed all the way *to the door.*',
              text: 'The buyer watches the order on a live map and can call or message the shopper on the way.',
              layer: { image: UI.delivery, side: 'left' },
            },
          ],
        },
        {
          kind: 'gallery',
          layout: 'trio',
          images: [P.home, P.shopperHome, P.onboard1],
          captions: ['The buyer’s home', 'The shopper’s home', 'The buyer’s first screen'],
        },
      ],
    },
    {
      label: 'Challenge',
      ground: 'soft',
      blocks: [
        {
          kind: 'statement',
          text: 'Too busy to shop. *Too careful to trust.*',
          note: 'Going to the market takes time and energy many people don’t have. Asking someone else to go raises new worries: who can be trusted, what it will really cost, and how to stay in the loop.',
        },
        {
          kind: 'gallery',
          layout: 'trio',
          images: [
            photo(s, 'photo-aisle', 1600, 1064, [800, 1600], 'Two women in a grocery aisle, one asking the other about a product.'),
            photo(s, 'photo-confused', 1600, 1205, [800, 1600], 'A man in a supermarket aisle, hand on his head, unsure what to pick.'),
            photo(s, 'photo-produce', 1600, 1066, [800, 1600], 'A woman choosing fresh vegetables at a market stall.'),
          ],
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'No time or energy', text: 'Some people are too tired or too busy to go to the market or the store.' },
            { title: 'Hard to find someone trustworthy', text: 'It isn’t easy to find a person you can trust to shop on your behalf.' },
            { title: 'No room to negotiate', text: 'Many buyers don’t get the freedom to negotiate the prices they pay.' },
            { title: 'A stressful, confusing process', text: 'From instructions to delivery, the whole process can feel stressful and unclear.' },
          ],
        },
      ],
    },
    {
      label: 'Research',
      blocks: [
        {
          kind: 'opener',
          label: 'Research',
          title: 'Asking how people *really* shop.',
          text: 'A short survey asked how people shop for groceries, what gets in their way, and whether they would use a service like Grouby. The answers shaped the product’s key features.',
        },
        {
          kind: 'numbers',
          items: [
            { value: 70, suffix: '%', label: 'have paid someone to help them shop for groceries' },
            { value: 65, suffix: '%', label: 'would trust a personal shopper to shop for them, if verified' },
            { value: 80, suffix: '%', label: 'would prefer to chat with the shopper before paying' },
            { value: 55, suffix: '%', label: 'say price negotiation is very important to them' },
          ],
          note: 'Share of survey respondents.',
        },
        {
          kind: 'survey',
          questions: [
            { q: 'How often do you shop for groceries in a month?', results: [['5+ times', 50], ['3–4 times', 25], ['1–2 times', 25]] },
            { q: 'How much do you usually spend on groceries per trip?', results: [['Over ₦20,000', 60], ['₦5,000–₦20,000', 25], ['Less than ₦5,000', 15]] },
            { q: 'On a scale of 1–5, how stressful is your grocery shopping experience?', results: [['3, moderately stressful', 45], ['4, very stressful', 25], ['5, extremely stressful', 15]], note: 'The remaining 15% chose 1 or 2.' },
            { q: 'How likely are you to use a mobile app to outsource your grocery shopping?', results: [['Very likely', 50], ['Unlikely', 25], ['Likely', 15], ['Not likely at all', 10]] },
            { q: 'How many minutes would you spend negotiating prices before confirming an order?', results: [['5–10 minutes', 50], ['10+ minutes', 35], ['Less than 5 minutes', 15]] },
            { q: 'Which payment method would you prefer for such a service?', results: [['Debit card', 45], ['Bank transfer', 45]], note: 'The remaining 10% is split between a wallet system and USSD.' },
          ],
          note: 'Share of survey respondents.',
        },
        {
          kind: 'prose',
          title: 'Two people, *one transaction.*',
          body: ['Two personas guided the design: one for buyers who want a convenient way to shop, and one for the personal shoppers who provide the service.'],
        },
        {
          kind: 'personas',
          personas: [
            {
              name: 'Priscilla Adebero',
              meta: 'Buyer · 32 · UI/UX designer and mother of two',
              image: photo(s, 'persona-priscilla', 900, 1350, [500, 900], 'Portrait of Priscilla, the buyer persona.'),
              background: 'A working professional who juggles work and family life, with little time left for shopping, especially for picking out quality items for her home.',
              goals: ['A faster, easier way to shop without going to physical stores', 'A trustworthy personal shopper who picks quality items at the right price', 'To feel in control of the shopping'],
              pains: ['Shopping takes time and drains her limited energy', 'Unclear prices leave her second-guessing every purchase', 'Without verified shoppers, she struggles to trust the process'],
            },
            {
              name: 'John Okeke',
              meta: 'Personal shopper · 27 · student and freelance shopper',
              image: photo(s, 'persona-john', 900, 1516, [500, 900], 'Portrait of John, the personal shopper persona.'),
              background: 'He enjoys helping people get their shopping done quickly, but often struggles with unclear communication, untrustworthy buyers and no clear process for delivery.',
              goals: ['To connect with trustworthy buyers and get clear instructions', 'An easy way to send updates from order to delivery', 'A structured process that saves time and grows his income'],
              pains: ['Finding clients who genuinely need his help', 'Slow, unclear messages from buyers', 'A shopping and delivery process without guidance'],
            },
          ],
        },
      ],
    },
    {
      label: 'Approach',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'Approach',
          title: 'Four ideas to make shopping help *feel safe.*',
          text: 'The research pointed to four things Grouby had to get right. Each became a feature.',
        },
        {
          kind: 'points',
          numbered: true,
          items: [
            { title: 'Personal shopper match', text: 'Buyers are connected with trusted personal shoppers who do the shopping for them.' },
            { title: 'Verified shoppers', text: 'Every shopper is verified, so buyers can hand over their list with confidence.' },
            { title: 'Easy negotiation', text: 'Buyers and shoppers chat and agree on prices quickly, in just two negotiation rounds.' },
            { title: 'A guided process', text: 'From placing the order to delivery, the app guides both sides step by step.' },
          ],
        },
      ],
    },
    {
      label: 'Process',
      blocks: [
        {
          kind: 'opener',
          label: 'Process',
          title: 'Sketched, scrapped, *sketched again.*',
          text: 'The work moved quickly from paper to a clickable prototype that could be put in front of buyers and shoppers.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Empathise', text: 'Conversations with people who dreaded market runs, and with people already shopping for others, showed where the gaps were.' },
            { title: 'Define', text: 'The stress points: missed messages, unclear prices, trust issues.' },
            { title: 'Ideate and prototype', text: 'Ideas were sketched, kept or dropped, then turned into a clickable prototype people could explore.' },
            { title: 'Test and improve', text: 'Personal shoppers and buyers clicked through the prototype; what was learned went back into the design.' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'pair',
          images: [
            img(s, 'sketches', 1400, 1946, [700, 1400], 'Paper sketches of six Grouby screens: home, product detail, order, sign up, order request and processing.'),
            img(s, 'flow', 1249, 1250, [700, 1249], 'The Grouby user flow from app launch and onboarding, through choosing an account type and sign-up, to browsing, the cart and sending an order to a personal shopper.'),
          ],
          captions: ['First sketches on paper: home, product, order and the shopper’s order request.', 'The user flow: one launch, two account types, and the path from browsing to a confirmed order.'],
        },
        {
          kind: 'compare',
          before: img(s, 'wire-fruits', 960, 2080, [480, 960], 'Wireframe of the Fruits category: a header and a two-column grid of grey blocks.'),
          after: P.fruits,
          labels: ['Wireframe', 'Final design'],
          caption: 'The structure held; colour, photography and the basket action brought it to life.',
        },
      ],
    },
    {
      label: 'The product',
      blocks: [
        {
          kind: 'opener',
          label: 'The buyer’s journey',
          title: 'From a grocery list to *a knock at the door.*',
          text: 'For buyers, every screen answers one question: what do I need to do next, and can I trust what happens after?',
        },
        {
          kind: 'scene',
          photo: F.produce,
          focus: '42% 50%',
          label: 'In the aisle',
          title: 'The list on your phone, *the shopper at the shelf.*',
          text: 'The buyer chooses from the same groceries the shopper will walk past, and sees who will be doing the shopping before sending the order.',
          layers: [
            { image: UI.fruits, x: 70, y: -6, w: 17, mx: 56, my: -5, mw: 40, speed: 0.6 },
            { image: UI.shopper, x: 50, y: 76, w: 30, mx: 6, my: 80, mw: 74, speed: 0.25 },
          ],
        },
        {
          kind: 'sequence',
          steps: [
            { image: P.onboard1, label: 'Onboarding', title: 'A promise in the first screen.', text: '“Skip the Market Rush, We’ve Got You!” and “Shop, Pay, Relax, It’s That Simple!” set out what Grouby does before anything is asked of the buyer.', ground: '#F2F8F3' },
            { image: P.home, label: 'Browse', title: 'Find it fast, add it in one tap.', text: 'The home screen leads with categories, then the groceries a buyer reorders, then everything else. Every card shows the price and how many have sold, with the basket one tap away.', ground: '#FFF6D6' },
            { image: P.cart, label: 'Choose a shopper', title: 'Know who is doing your shopping.', text: 'The cart recommends a personal shopper, with a rating and the option to change them.', ground: '#E5F3EA' },
            { image: P.shopperProfile, label: 'The shopper', title: 'Experience, reviews, response time.', text: 'A shopper’s profile shows their experience, orders completed, response time and what other buyers said.', ground: '#E5F3EA' },
            { image: P.tracking, label: 'Delivery', title: 'Follow the order to your door.', text: 'Once the shopping is done, the buyer can follow the shopper on a live map, see the status and reach them if needed.', ground: '#FDEDEF' },
          ],
        },
      ],
    },
    {
      label: 'Negotiation',
      ground: 'accent',
      blocks: [
        {
          kind: 'opener',
          label: 'The core idea',
          title: 'Haggling, like *at the market.*',
          text: 'Price is where trust is won or lost, so Grouby lets buyers and shoppers agree it in the open, before payment. The chat holds the whole order, and changes are spelled out item by item.',
        },
        {
          kind: 'annotated',
          image: P.chat,
          side: [P.renegotiate],
          marks: [
            { x: 54, y: 72, title: 'Changes, spelled out', text: 'A modified order lists each changed item with its new price and the new total, then asks for a review.' },
            { x: 22, y: 92, title: 'Confirm', text: 'Once both agree, the buyer confirms and the order moves forward.' },
            { x: 50, y: 92, title: 'Renegotiate', text: 'Suggest a different price. The Edit price screen counts the rounds left: two in all.' },
            { x: 78, y: 92, title: 'Decline', text: 'If they can’t agree, either side can cancel the order.' },
          ],
          caption: 'The order chat and the Renegotiate screen, where the buyer edits the price item by item.',
        },
      ],
    },
    {
      label: 'Shoppers',
      blocks: [
        {
          kind: 'opener',
          label: 'The shopper’s side',
          title: 'Turn your hustle *into earnings.*',
          text: 'For personal shoppers, Grouby is a way to work: verified once, matched with orders, and paid with a clear view of what they have earned.',
        },
        {
          kind: 'scene',
          photo: F.veg,
          focus: '62% 50%',
          layers: [{ image: UI.request, x: 4, y: 14, w: 34, mx: 4, my: 62, mw: 76, speed: 0.5 }],
          caption: 'A new request arrives with everything the shopper needs to say yes: who, where, what and how much.',
        },
        {
          kind: 'sequence',
          steps: [
            { image: P.idEmpty, label: 'Verification', title: 'A quick ID check.', text: 'Shoppers upload the front and back of their national ID card. No long forms: the check is what lets buyers trust them.', ground: '#E5F3EA' },
            { image: P.idFilled, label: 'Verification', title: '…and you’re in.', text: 'Both sides uploaded, Continue lights up. The check is the shopper’s pass to more orders.', ground: '#E5F3EA' },
            { image: P.shopperHome, label: 'Orders', title: 'New requests, front and centre.', text: 'The shopper’s home leads with new order requests, each with the buyer, the items and the amount, and the choice to contact the buyer or accept.', ground: '#F2F8F3' },
            { image: P.earnings, label: 'Earnings', title: 'See the hustle add up.', text: 'A second tab turns the same home into earnings: the running total and how it compares with the day before.', ground: '#FFF6D6' },
          ],
        },
        {
          kind: 'gallery',
          layout: 'track',
          images: [P.signup, P.login, P.product, P.loader, P.fruits, P.onboard2],
          caption: 'Every step, designed: sign up, log in, product details, a personalised loading state, a category and onboarding.',
        },
      ],
    },
    {
      label: 'Identity',
      ground: 'soft',
      blocks: [
        {
          kind: 'palette',
          colours: [
            { name: 'Grouby green', hex: '#26AE60', role: 'Primary actions and highlights' },
            { name: 'Charcoal', hex: '#2E332F', role: 'Text' },
            { name: 'Deep green', hex: '#007331', role: 'Palette' },
            { name: 'Maroon', hex: '#750214', role: 'Palette' },
            { name: 'Red', hex: '#DE0427', role: 'Logo on brand applications' },
            { name: 'Yellow', hex: '#F5C001', role: 'Palette' },
          ],
          type: { family: 'Plus Jakarta Sans', text: 'One typeface carries the whole product, in bold and regular weights across a scale from 64 down to 12 pt, from onboarding headlines to the smallest order details.' },
        },
        {
          kind: 'gallery',
          layout: 'trio',
          images: [
            photo(s, 'brand-tote', 1400, 1268, [800, 1400], 'A black Grouby tote bag with the logo in red, on a green background.'),
            photo(s, 'brand-bag', 1400, 1150, [800, 1400], 'A Grouby paper bag handed to a smiling customer, with order status notifications above.'),
            photo(s, 'brand-courier', 1400, 1452, [800, 1400], 'A Grouby courier on a bicycle with a branded delivery box, beside a “Thank you for shopping with Grouby” confirmation.'),
          ],
          captions: ['Tote bag', 'Delivery bag and order updates', 'Courier'],
        },
        {
          kind: 'film',
          src: '/media/cases/grouby/grouby-film-720.mp4',
          poster: '/media/cases/grouby/grouby-film-poster.webp',
          label: 'A film of the Grouby app.',
        },
        {
          kind: 'video',
          slot: 'grouby/prototype',
          still: img(s, 'prototype', 1800, 1197, [900, 1800], 'The Grouby prototype in Figma: splash, onboarding, sign-up, home, cart, checkout, orders, wallet and profile screens linked by prototype connections.'),
          stillCaption: 'The prototype in Figma: every screen, linked.',
        },
      ],
    },
    {
      label: 'Delivered',
      ground: 'deep',
      blocks: [
        {
          kind: 'opener',
          label: 'What was delivered',
          title: 'Shopping help you can trust, *at a price you agreed.*',
          text: 'Verified shoppers, open conversations, prices both sides agree on, and an order you can follow to your door.',
        },
        {
          kind: 'points',
          items: [
            { title: 'Research', text: 'A ten-question survey, two personas and an empathy map for both sides of the service.' },
            { title: 'Structure', text: 'Sketches, the user flow from launch to a confirmed order, and wireframes.' },
            { title: 'Interface', text: 'The buyer and shopper apps: onboarding, verification, browsing, cart, negotiation, tracking and earnings.' },
            { title: 'Identity and prototype', text: 'The palette, type and brand applications, and a clickable prototype of the whole app.' },
          ],
        },
      ],
    },
  ],
  closing: 'Grouby brings personal shopping into one product built around trust.',
  credits: [
    { what: 'Shopper with her phone and trolley (opening)', source: 'Gustavo Fring, Pexels photo 4971946', url: 'https://www.pexels.com/photo/4971946/', licence: 'Pexels licence' },
    { what: 'Lagos street market', source: 'Godiva Omoruyi, Pexels photo 23490764', url: 'https://www.pexels.com/photo/23490764/', licence: 'Pexels licence' },
    { what: 'Supermarket aisle in Lagos', source: 'Ninthgrid, Pexels photo 30688912', url: 'https://www.pexels.com/photo/30688912/', licence: 'Pexels licence' },
    { what: 'Two women trading greens at a market', source: 'Kold Shots, Pexels photo 33489786', url: 'https://www.pexels.com/photo/33489786/', licence: 'Pexels licence' },
    { what: 'Shopper with a red basket and his phone', source: 'Kampus Production, Pexels photo 8476597', url: 'https://www.pexels.com/photo/8476597/', licence: 'Pexels licence' },
    { what: 'Shopper with an orange basket', source: 'R F, Pexels photo 4177735', url: 'https://www.pexels.com/photo/4177735/', licence: 'Pexels licence' },
    { what: 'Choosing oranges', source: 'Gustavo Fring, Pexels photo 4971911', url: 'https://www.pexels.com/photo/4971911/', licence: 'Pexels licence' },
    { what: 'Checking a wicker basket', source: 'Ivan S, Pexels photo 7990620', url: 'https://www.pexels.com/photo/7990620/', licence: 'Pexels licence' },
    { what: 'Shoppers in an aisle and at a market stall; the persona portraits', source: 'From the Grouby Behance presentation (original photo sources not recorded)', licence: 'As used in the original presentation' },
  ],
};
