# Case studies: research, inventory and direction

Phase 1 and 2 of the case-study brief. Nothing here is built yet. Sources were read in full, file by file.

## 1. What exists today

**Portfolio.** React 19, TypeScript, Vite, GSAP + ScrollTrigger. No router: the site is one page. Fonts: Groovezilla (display), Geist and Geist Mono. Palette: paper `#f5f3ec`, night `#111210`, ink, plus the game accents (Mario red, blue, green, Tetris yellow, cyan). No smooth-scroll library; motion is GSAP.

**Projects shown.** 15, in `src/content/projects.ts` (the Works overlay). Six are also levels in the case-study journey (Aura, Grouby, Nexora, Noma, Dreamfund, SureSay). Every "View case study" link is a placeholder (`#case-study-<slug>`).

**Source material.** Aurel Studio's site (`Builds/Aurel/web`) holds a written case study for 12 of the 15 (`src/content/studio/<slug>.ts`), each drawn from the project's Figma file, Behance post, live site or build notes, with flags where the sources disagree. Images are exported at 2–3 widths as WebP in `public/assets/studio/<slug>/` (about 91 MB in all). Several already include Pexels scene photography with the real screen mapped in.

| Project | Written case study | Images | Films |
|---|---|---|---|
| Aura | Yes (Aurel) | 60 files | 1 (site showcase, 1:01) |
| Grouby | Yes | 75 | 1 (720p film); prototype video pending |
| Dreamfund | Yes | 60 | 1 (promo, 0:34) |
| Passpadi (app) | Yes | 51 | prototype video pending |
| Homiez | Yes | 46 | prototype video pending |
| SureSay | Yes | 50 | prototype video pending |
| AthletiQ | Yes | 25 | prototype video pending |
| Nexora | Yes | 46 | 1 (product film, 0:24) |
| Noma | Yes | 72 | 4 (discovery, Inspire Me, itinerary, showcase) |
| Nuvia | **No** | 12 campaign graphics (`Downloads/Graphics Nuvia`), a `Nuvia.pdf` not yet read | none |
| Passpadi Website | **No** | 6 images (hero, laptop, page, CTA, examiner, solver) | none |
| Newcly | Yes (thin: no written story in the source) | 22 | site video pending |
| Urban Threads | Yes (thin) | 23 | store video pending |
| AG Luxury | Yes | 27 | walkthrough pending |
| Spotify Halloween | **No** (independent concept) | 5 images (`Aurel/web/public/assets/works`) | none |

## 2. Per-project inventory

Legend: **Have** = in the source files. **Missing** = not in any source; must not be invented. **Needed** = assets that would make the page work as designed.

### Aura — website design and development (2026, live, in development)
- **Story:** landing page for a fragrance house with four scents; the Figma design (19 frames) brought to life without being redrawn; one bottle carried from hero to footer, where it becomes the R in AURA.
- **Role:** web design, creative development, motion design, front-end.
- **Have:** the storyboard insight (frames as states of one moment), six interaction principles, preloader, WebGL scent transitions, spray sequence scrubbed by scroll, footer hand-off, mobile recomposition, a "where it stands" list. Desktop captures, 5 phone captures, a Pexels hand photo, the film.
- **Missing:** any results (the stats and prices on the site are design content, not outcomes). Store, search and cart are interface only.
- **Direction:** *the bottle is the camera.* Cream page that floods oxblood at the end. A pinned scene where the four scent fields replace each other on scroll (the colour flood is exactly what the reference does with orange). Cormorant italic for headlines. The film as a full-bleed interlude. This is the flagship.

### Grouby — product design (grocery app, buyers and personal shoppers)
- **Story:** busy people can't shop and don't trust someone else to; Grouby matches buyers with verified shoppers and lets them agree prices before payment.
- **Role:** research, personas, user flow, wireframes, UI. Tools: Figma, Miro, Photoshop, Google Forms.
- **Have:** 10 survey questions with exact results, two personas with empathy map, four approach ideas, sketches, user flow, wireframe-vs-final, buyer and shopper journeys, the negotiation chat (two rounds), brand applications (tote, bag, courier), market and kitchen photography, a 720p film.
- **Missing:** survey sample size; outcomes; the prototype video (a still exists).
- **Direction:** *from the market to the door.* Food photography full-bleed. Survey figures as very large numerals, one at a time. The negotiation as a pinned phone with the chat filling in. Buyer and shopper sides as a split or a flip.

### SureSay — product design (trusted reviews, Nigeria)
- **Story:** fake and paid reviews; SureSay adds receipts, photos, comments, votes and flagging.
- **Role:** strategy, research, competitive analysis, personas, IA, flow, wireframes, logo, visual design.
- **Have:** 8 interview questions, 5 yes/no survey results, 7-platform competitive table, two personas (by role), six features, IA and flowchart, Mrs. Ayo's four-step journey, review-status screen, logo, office photo.
- **Missing:** sample size; outcomes; prototype video. **Conflict to confirm:** the original personas give contradicting names, ages and pronouns, so they are shown by role.
- **Direction:** *from doubt to verified.* Navy, with mint used only when something is verified. The competitive matrix as a stark full-width grid that fills in. A stamp-like tick as the recurring mark.

### Noma — product design and development (travel discovery app, 2026)
- **Story:** travel apps start at a chosen destination; Noma starts earlier, with a photo, a video, a mood or a place nearby, then plans the days.
- **Role:** product, interaction and motion design, mobile development.
- **Have:** six product principles, four "ways in", the destination page annotated, planning rules, honesty rules for data, design system, 22 phone captures, a Gion dusk photo, a hand photo, four films. "Where it stands": built and tested in its web build; backend not connected; not in app stores.
- **Missing:** users, research, results (the files say so explicitly).
- **Direction:** *closest kin to the reference.* A full-bleed photograph opening, a route line drawn by scroll between places, the four ways in as chapters, films as cinematic breaks.

### Dreamfund — website design and development (school-fee platform, 2026, live)
- **Story:** one page for two audiences, schools and parents; Figma to live site, then a design review that made it quieter.
- **Role:** web design, UI design, front-end.
- **Have:** the dashboard and parent app built in code, the refinement list (type scale, fewer boxes, one blue moment), mobile recomposition, cafe laptop and tablet photography, the promo film.
- **Missing:** outcomes. All school names, people and figures in the visuals are sample data.
- **Direction:** *two audiences, one page.* A split composition that divides into schools and parents, then rejoins. The dashboard running off the edge of the screen. The before/after of the refinement.

### Nexora — website development (financial operations concept, 2026, live)
- **Story:** payments, invoices and cash flow in one view, explained by isometric drawings that build as you scroll; a 24-second film from the same kit.
- **Role:** web design, illustration, motion, front-end.
- **Have:** the object vocabulary (coin = payment, pin = invoice…), monochrome system, kit rules, motion rules, dashboard on three sizes, film frames, the film.
- **Missing:** outcomes (concept; figures are illustrative by its own footer).
- **Direction:** *one payment, followed.* Monochrome, drawing-led, generous white. A horizontal pinned track that follows one coin through the sections. The film as the centrepiece.

### Passpadi — product design (AI study companion, client: Passpadi)
- **Story:** notes in, exam-ready out.
- **Role:** product design, UI/UX.
- **Have:** the CEO's problem statement, research with 25 students (five percentages), Gauth/Photomath review, two personas, five design decisions each tied to a figure, before/after home iteration, IA, brand applications, a qualitative outcome (students said studying felt faster and less stressful; the client was pleased).
- **Missing:** prototype video. **Conflict to confirm:** the design-decision slides cite 68% and 64% where the insights slide says 72% and 65%; the files use 72 / 65.
- **Direction:** *every feature traces to a number.* Five chapters, each opening on its percentage set huge, then the screen that answers it.

### Homiez — product design (roommate matching, self-initiated, six days)
- **Have:** survey highlights (83%, 60%, 93%), competitive table, persona Blossom, user flow, lo-fi wireframes, six-question setup, map search with match pins, chat.
- **Missing:** sample size, outcomes, prototype video.
- **Direction:** *six days, one roommate.* Blossom's story told day by day (the six-day timeline is a ready-made structure). The map with match percentages as a large interactive moment.

### AthletiQ — product design (fitness, self-initiated)
- **Have:** interviews with five people, four insights, persona Liam, a day with the four tabs, design system, phone captures, a desktop render, office hand photo.
- **Missing:** outcomes, prototype video, published hex values (colours were sampled). **Conflict:** the screen narratives describe Liam differently from the persona (persona followed). The sign-up screen says "Homiez" and is not shown.
- **Direction:** *a day, morning to evening.* The background light changes with the time of day as the phone stays pinned.

### Newcly — website design
- **Have:** page captures (home, case studies, achievements, services, mobile), Pexels typing photo, palette.
- **Missing:** any written story, the brief, the display typeface name, outcomes. The page's stats, logos and testimonial are placeholders; its FAQ was copied from AG Luxury.
- **Direction:** short and fast. Dark, the purple arc as the opening light, the pages moving past at speed.

### Urban Threads — website design (Gen Z streetwear store)
- **Have:** home page sections, product grid, editorial banner, cover, laptop photo.
- **Missing:** brief, outcomes. The home page features a collaboration with a real artist; it is left out. Typos in the source ("Availble", mixed # and ₦).
- **Direction:** zine-like. Big photography, tape bands crossing the page, heavy display type.

### AG Luxury — website design (luxury real estate, 2025)
- **Have:** the task and keywords, grid guide, full homepage, facilities, four page heroes, mobile, typography and palette, living-room laptop photo.
- **Missing:** outcomes (page figures are content). Butler isn't a web font.
- **Direction:** slow and generous. Arches as image masks, Bodoni italic, burgundy. The homepage presented as one tall scroll inside a frame.

### Nuvia — product design (invoicing and payments)
- **Have:** 12 campaign graphics (editorial portraits with teal type and line motifs), a summary from its build plan, a logo.
- **Missing:** everything that makes a case study: the problem, research, process, product screens. `Nuvia.pdf` (6.8 MB) could not be opened here.
- **Direction:** a campaign-led visual page, if that's all there is. **Needs material.**

### Passpadi Website — website design
- **Have:** six images. No written record.
- **Option:** fold into the Passpadi case study as its final chapter (the same product, its marketing site), rather than a page with nothing to say.

### Spotify Halloween — independent concept
- **Have:** five images. Must keep the disclaimer: not commissioned by or affiliated with Spotify.
- **Direction:** a short visual piece on moonlit night. No problem or outcome sections, because there aren't any.

## 3. The reference: what it does

Studied by scrolling the page at desktop width.

1. **Arrival.** A preloader on a contour-map texture: a counter to 100 while a route line draws between two points, then "100 Years 100 Stories". The hero is revealed through a torn-paper mask.
2. **Hero.** A full-bleed photograph with an enormous condensed title over it and a small script line above. Prev/next arrows to the neighbouring chapters, a "2/8" counter, "Scroll to explore".
3. **Hero exit.** On scroll the photo shrinks, tilts a few degrees and becomes a postcard on the page. The navigation turns into a chapter progress bar (Welcome · Stories · Deals · Detours) that fills as you read.
4. **Chapter openers.** Always: a script word, a small caps line, a huge stacked headline, one short paragraph. Lots of empty space around them.
5. **Colour floods.** The ground changes colour with a torn edge (cream to orange and back), and props (surfboards) drift across the type.
6. **Pinned explanation.** A route map that draws itself as you scroll, with the stops listed beside it and a mileage counter climbing.
7. **A 3D world.** A scroll-driven WebGL map, with the van driving the route and a second progress bar.
8. The conventional part (hotel cards) is the weakest part of the page.

**What to borrow:** the rhythm (huge opener → short text → immersive visual → breathing room), the chapter progress bar, colour floods between chapters, the hero-to-postcard exit, pinned scroll-drawn explanations, full-bleed photography with type over it.
**What not to borrow:** its branding, its torn-paper and script-font look, 3D/WebGL worlds (high cost, not needed for this content), the card carousels.

## 4. Proposed system

- **Routes:** `/work/<slug>` for all 15, with a small history-based router (no dependency), the case study loaded lazily as its own chunk, and a Vercel rewrite so deep links work. The homepage is unchanged except that its "View case study" links point at the routes.
- **Content:** one file per project in `src/cases/<slug>.ts`, with typed sections. Each project chooses its own sequence of compositions; nothing forces the same order.
- **Compositions (shared vocabulary):** full-bleed photo with type over it; hero-to-postcard exit; pinned phone with steps scrolling past; huge numeral statements; colour-flood chapter breaks; side-by-side pair; overlapping phone cluster; laptop/desktop spread; a screen that runs off the page edge; a horizontal pinned track; full-width film; annotated screen; next-project transition.
- **Identity:** the portfolio's frame stays (nav, Geist / Geist Mono labels, paper and night, the pixel details). Inside it, each project brings its own colours and display face, as the source files already define.
- **Assets:** copied from Aurel into `public/media/cases/<slug>/`, only what each page uses. Missing ones get a labelled placeholder with its name, size, ratio and what belongs there.
- **Motion:** GSAP + ScrollTrigger (already installed). Reduced motion gets every composition in its final state.

## 5. Decisions needed before building

1. **Source material:** are these Aurel Studio case-study files the documents you meant, or are there others to add?
2. **Thin projects:** Nuvia, Passpadi Website and Spotify Halloween have little or no written material.
3. **Order:** build the system with one or two flagship pages first for review, then the rest.
4. **Conflicts to confirm:** SureSay personas, Passpadi's 68/64 vs 72/65, AthletiQ's persona.
