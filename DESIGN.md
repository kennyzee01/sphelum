# Design System — V1.0

The foundation for Pelumi's portfolio. Editorial and restrained first, playful second:
gaming references (Tetris, the World 1-1 level) appear as moments, never as the
overall look.

All tokens live in **`src/styles/tokens.css`** as CSS custom properties. Shared component
classes live in **`src/styles/components.css`**. JavaScript mirrors for animation code are
in **`src/design/motion.ts`** and **`src/design/breakpoints.ts`**. Change a value in one
place and it updates everywhere.

---

## 1. Typography

| Role | Family | Token |
| --- | --- | --- |
| Hero headline, project titles | **DKS Groovezilla** (Dikas Studio) | `--font-display` |
| Headings, body, nav, buttons | Söhne → **Geist** (current) | `--font-sans` |
| Metadata, labels, counters, game UI, loading | Söhne Mono → **Geist Mono** (current) | `--font-mono` |

**Why Geist for now:** Söhne (Klim Type Foundry) is a commercial typeface and needs a
web licence. Geist is the specified fallback. It is open source, shares Söhne's neutral
grotesque proportions, and has a matching mono, so swapping later does not reflow layouts much.
Both families are self-hosted variable fonts via `@fontsource-variable/geist` and
`@fontsource-variable/geist-mono`.

**Adding Söhne once licensed:**
1. Put the `.woff2` files in `src/assets/fonts/`.
2. Declare `@font-face` for `"Söhne"` and `"Söhne Mono"` at the top of `tokens.css`.
3. Prepend them to `--font-sans` and `--font-mono`.
4. Update the two font checks in `src/preloader/loading/tasks.ts`.

**Groovezilla** is self-hosted from `src/assets/fonts/` (WOFF2, converted from the supplied
TTFs). It has one weight (400) in six widths, declared as one family so `font-stretch`
selects the width: 75% Condensed, 87.5% Semi-Condensed, 100% Normal, 112.5% Semi-Expanded,
125% Expanded and 150% Extra-Expanded. Only the widths in use download: Semi-Condensed for
the headline and Normal for project titles. The preloader waits for both. It has no `→`
glyph, so arrows are drawn as SVG. **Licence:** the supplied files are the *Personal Use*
release. Buy a commercial/web licence from Dikas Studio before the site goes public.

**No pixel fonts.** Pixel lettering is reserved for actual game elements, such as the "?" on blocks.

### Scale (fluid, `clamp()` between 360px and 1440px viewports)

| Token | Range | Use |
| --- | --- | --- |
| `--text-hero` | 44 → 144px | Hero headline only |
| `--text-section` | 36 → 80px | Section headings |
| `--text-project` | 28 → 64px | Project headings |
| `--text-title` | 22 → 32px | Card and panel titles |
| `--text-body` | 16 → 20px | Body copy |
| `--text-small` | 14 → 16px | Supporting copy |
| `--text-meta` | 11 → 13px | Mono metadata, labels |

The brief's hero spec is 88–144px on desktop. `--text-hero` reaches 88px at about 1024px wide
and drops below that only on tablets and phones, where the brief asks for a responsive
size. The hero also caps it by width (so line one never wraps) and, on short desktop
windows, by height (so the level keeps its sky).

**Leading:** `--leading-tight` 0.9 (display), `--leading-heading` 1.02, `--leading-snug` 1.25, `--leading-body` 1.55.

**Tracking:** `--tracking-hero` −0.045em, `--tracking-heading` −0.03em, `--tracking-title` −0.015em,
`--tracking-body` −0.005em, `--tracking-meta` +0.08em (mono, uppercase).

**Weights:** regular 400, medium 500, semibold 600, bold 700, heavy 800.

### Hero headline treatment

Only the hero headline gets texture:
- Groovezilla Semi-Condensed, sentence case, tracking −0.015em, leading 0.86
- always two lines: "A little jump / goes a long way."
- sized so the longer line spans about half the stage on desktop (and is capped by height),
  or the full column on stacked layouts
- warm paper ink (`#fdf9f0 → #f2e8d4`) with a fine baked grain, clipped to the letterforms
- a two-step extrusion in `--game-sky-deep` plus a soft drop shadow

Everything else stays flat.

---

## 2. Colour

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | `#F5F3EC` | Light background |
| `--color-night` | `#111210` | Dark background |
| `--color-ink` | `#171815` | Primary text |
| `--color-ink-muted` | `#77766F` | Secondary text |
| `--color-line` | `#DCDAD2` | Borders, dividers |

**Accents. Use sparingly, one at a time:**

| Token | Value | Typical use |
| --- | --- | --- |
| `--accent-mario-red` | `#E84444` | Default `--accent`: primary hover, active counters |
| `--accent-mario-blue` | `#3985ED` | Focus ring |
| `--accent-mario-green` | `#399B57` | Success / positive state |
| `--accent-tetris-yellow` | `#F4D84B` | Text selection, highlights |
| `--accent-tetris-cyan` | `#35BDD3` | Secondary highlight |

Game-world colours (`--game-sky`, `--game-sky-deep`) exist only for the hero level.

**Semantic tokens** (`--surface`, `--surface-raised`, `--text`, `--text-muted`, `--border`,
`--border-strong`, `--focus-ring`, `--accent`) are what components use. Adding
`.theme-dark` to any container flips them to the night palette.

**Rules:**
- Paper and ink do roughly 90% of the work.
- An accent marks one thing per view: the active item, a hover, a focus.
- Never combine more than two accents in one component. Project placeholders each take a
  single accent as identity.

---

## 3. Layout

- **Container:** `--container-max: 1440px` (`.l-container`).
- **Grid:** 12 columns (`.l-grid`). Children span columns with `grid-column`.
- **Horizontal padding (`--gutter-x`):** 20px mobile, 32px from 768px, 64px from 1280px.
- **Grid gap (`--grid-gap`):** 16 / 20 / 24px.
- **Header height:** 64px, or 72px from 1024px.

Asymmetric editorial layouts are encouraged: offset columns, oversized type running
across the grid, panels tucked against type.

### Breakpoints

| Name | Min width |
| --- | --- |
| `sm` | 640 |
| `md` | 768 |
| `lg` | 1024 |
| `xl` | 1280 |
| `2xl` | 1440 |

CSS uses the raw values in media queries. Use `breakpoints` / `atLeast()` from
`src/design/breakpoints.ts` in JavaScript.

### Spacing

A 4px base: `--space-1` (4) through `--space-40` (160). Use the scale; avoid one-off values.
Section rhythm is `--section-gap`.

### Radii, shadow, layering

- **Radii:** `--radius-xs` 2 · `sm` 4 · `md` 8 · `lg` 16 · `pill`. The system is mostly square; `sm` is the default.
- **Shadows:** `--shadow-panel` for floating panels, `--shadow-control` for controls.
- **Z-index:** `--z-base`, `--z-stage`, `--z-content`, `--z-overlay`, `--z-preloader`.

---

## 4. Components (`src/styles/components.css`)

| Class | Notes |
| --- | --- |
| `.c-btn--primary` | Ink fill. The hover turns to `--accent`. |
| `.c-btn--secondary` | Outline. |
| `.c-btn--small`, `.c-btn__icon` | Modifiers. Disabled via `disabled` or `aria-disabled`. |
| `.c-control` | 48px square icon control (the hero's ↑ ↓). Supports `aria-disabled` and `data-pressed`. |
| `.c-nav` | Navigation with `__brand`, `__links` and `__link` (underline grows on hover). |
| `.c-card` | Project card: `__media` is 16:10 with a hover scale, plus `__meta`. |
| `.c-meta` | Mono uppercase metadata label with tabular numerals. |
| `.c-section-heading` | Section heading, with `__eyebrow` for the small label above. |
| `.c-divider` | Divider. Modifiers: `--strong`, `--dashed`. |
| `.c-overlay` / `.c-panel` | Modal overlay and raised panel, with `__header`. |
| `.c-loading` | Loading readout: `__row` (label and percentage) and a dashed `__track`. |
| `.hero-pad` (hero) | The level's controller: two keycaps (UP = next, DOWN = previous) set into a recessed plate in the ground strip, plus a mono status readout. Keycaps have a 4px dark edge, lift on hover, travel the full edge when pressed and dim when `aria-disabled`. |
| `.project-card` (hero) | Compact editorial card on warm paper with a 5px solid edge and a cast shadow. On desktop it stands on the ground. Layout: counter and progress pips, then a square preview beside the category, title (display face) and a two-line summary, then a footer with role, tools and the case-study link. |
| `.c-block-btn` | The tactile CTA. A rectangular face over a 6px dimensional edge (Tetris), with corner rivets (the ? block). It lifts 2px on hover and travels the full edge depth when pressed. `--accent` uses the ? block yellow. Use one per view, for the action that matters most. |

Type helpers: `.t-hero`, `.t-section`, `.t-project`, `.t-title`, `.t-small`, `.t-muted`.

---

## 5. Motion

| Token | CSS | JS (`motion.ts`, seconds) |
| --- | --- | --- |
| instant | `--duration-instant` 90ms | `duration.instant` |
| fast | `--duration-fast` 160ms | `duration.fast` |
| base | `--duration-base` 280ms | `duration.base` |
| slow | `--duration-slow` 520ms | `duration.slow` |
| slower | `--duration-slower` 900ms | `duration.slower` |

| Easing | CSS | GSAP | Use |
| --- | --- | --- | --- |
| standard | `--ease-standard` | `power2.out` | Most UI |
| out | `--ease-out` | `expo.out` | Reveals, settling |
| in-out | `--ease-in-out` | `power3.inOut` | Moves between states |
| emphasis | `--ease-emphasis` | `back.out(1.7)` | Small playful moments only |
| exit | — | `power3.in` | Leaving the screen |

**Reduced motion:**
- `prefers-reduced-motion: reduce` collapses the CSS durations to 1ms.
- In JavaScript, check `prefersReducedMotion()`.
- The preloader fades its pieces in place.
- In the hero, the character moves instantly to the chosen block and the panel updates without a reveal.
- In development, `?reducedMotion` previews this.

**Performance:**
- Animate `transform`, `opacity` and `clip-path`.
- Avoid full-screen `filter` animations.
- Bake static textures (grain) once.

---

## 6. Gaming references

| Area | Approach |
| --- | --- |
| Preloader | Tetris on a CRT. Dimensional pieces, real loading progress. |
| Hero | A World 1-1 inspired level. Original pixel art drawn in code (`src/hero/game/sprites.ts`); no Nintendo assets. Rendered at whole-number pixel scales so every sprite pixel stays the same size. |
| Elsewhere | Accents and small details only, such as a counter, a hover or a cursor moment. |

---

## 7. One world: hero → Wall of Fame

The hero and the Wall of Fame share a single pixel world. They are not two scenes stitched together.

- **Bridge.** `src/world/bridge.ts` lets the hero register its game, its root element and an empty stage layer.
- **Scene.** On desktop, the wall attaches a `StageScene` (`src/wall/WallScene.ts`) to the hero's game. It draws into the hero's own canvas, at the same scale, on the same ground.
- **Character.** Mario never leaves that canvas, so he can't be duplicated or jump position.
- **Pinning.** The hero becomes `position: sticky` over a 240svh runway (`src/world/world.css`). A scrubbed ScrollTrigger timeline drives the transition. The runway collapses when the wall isn't attached.
- **Exits.** The hero marks the elements that leave during the transition with `data-world-exit="up | right | fade"`. The wall animates them, so the hero never needs to know about the wall.
- **Scroll anchoring.** The track sets `overflow-anchor: none`. Without it, the browser's scroll anchoring fights the moving pinned content and scrolls the page by itself.
- **Smaller screens and reduced motion.** The same painter (`src/wall/painter.ts`) draws a standalone wall in its own section.

Wall rules:
- Bricks are whole 16px art tiles in five tones, so the wall is always built from complete blocks.
- The wall has one opening: a full-width channel with two courses of brick above and below (`src/wall/layout.ts`).
- Construction is deterministic for any progress value, so scrolling backwards un-builds it exactly.

Filmstrip (`src/wall/FilmStrip.tsx`):
- **Aurel Studio films only.** Aurel Engineering material (the electrical walkthrough and layout-tool films) never appears. The sources are listed in `src/wall/content.ts`.
- Every film is the same 16:9 size and encode (854 × 480 excerpt, H.264, muted, faststart), with a 12px gap between films. No titles or labels; names are used only for screen-reader descriptions.
- Films travel right to left at a constant speed (a film crosses its own width in 14s). The films are laid out twice in a row; the strip moves by exactly one set's width and wraps, so the loop never visibly resets.
- The strip can be dragged (mouse or touch), with momentum on release. On phones the whole standalone wall is the handle (`data-film-surface`). Vertical swipes still scroll the page. Keyboard focus holds the travel still. There is no pause control.
- Each film downloads only as it nears the opening. It plays only while inside the opening, with the wall on screen, the tab visible and no drag in progress; otherwise the video element itself is paused.
- Reduced motion: the strip stands still, scrolls by hand with snapping, and each film has its own play button. Nothing autoplays.

Below the wall: **WALL OF FAME** (Groovezilla, 112.5% width, paper ink), then four metrics and straight into the closing statement, with no biography in between. The sources for each figure are noted in `src/wall/content.ts`. A metric with `figure: null` is a placeholder: it shows flagged in yellow in development and is left out of the build.

Closing statement (`src/wall/JumpingStop.tsx`): the full stop is a platform. The character waits on the baseline beside it. When the statement comes into view, the stop gives its hop as the cue, he jumps after it and lands on its top surface, and the stop compresses under him and springs back. He stays there idling (with a blink), and makes two small hops in place, 6.5s apart; pointing at the stop also triggers a hop. His soles are aligned to the stop's top edge by the lowest opaque row of each sprite frame. Leaving and returning replays the landing. With reduced motion he simply stands on the stop. The heading's accessible name comes from `aria-label`, because hidden text inside it would be painted by the clipped ink.

## Development switches (dev server only)

| Query | Effect |
| --- | --- |
| `?skipPreloader` | Opens straight on the hero. |
| `?reducedMotion` | Forces the reduced-motion experience. |
| `?preloaderHold` | Holds the preloader on screen. |
| `?preloaderDelay=ms` | Simulates a slow asset. |
| `?preloaderFail` | Simulates a failed asset. |

## Case study journey (`src/journey/`)

The closing statement ("Every great thing starts with a jump.") is the first panel of the journey (`src/wall/Closing.tsx`).

Desktop (≥1024 × 600, motion allowed), `PinnedJourney.tsx`:
- A sticky viewport over a scroll runway. Scrolling moves a horizontal track 1:1 (the camera pans right); scrolling up reverses everything.
- The plan: rest on the statement → the leap (he jumps off the full stop and lands on the ground that starts past it) → the "Selected work" title → six levels, each a screen wide with a rest → the finish (the camera stops, he walks to the flagpole, the flag comes down).
- Scroll settles on the nearest rest (no momentum projection), so travel never stops between levels and he never walks on mid-presentation.
- He stays at one point on screen like a side-scroller camera; his walk cycle follows distance travelled (and faces back when you scroll up), he jumps each pipe on a path tied to scroll, and when a level settles he hops and bumps its ? block (a coin pops). Idle with a blink when scrolling stops.
- The level HUD shows progress and jumps to any level; a level that takes keyboard focus is brought to its rest.
- Hand-off with the full stop: `journey:settle` and `data-away` (see JumpingStop).

Smaller screens and reduced motion, `RailJourney.tsx`: the statement as it is, then the levels in a native scroll-snap rail with prev/next keycaps; he walks a strip of ground below as a progress marker (static with reduced motion).

Content (`content.ts`): copied word for word from each project's case study file, without studio attribution. Images are the case studies' own exports in `public/media/work/`. Case study links are placeholders until the case study pages exist (see `content.ts`); nothing about them is shown to visitors.

Presentation (`CaseLevel.tsx`, one component for all six levels):
- Title screen: "Selected / work" with the second line stepped in and the count in the space it leaves; a "Scroll to play" cue on the right; below, the level select as six stops on a dotted path (1-1 lit as Start, each stop takes its project's colour on hover and jumps to that level). The HUD's level chips stay hidden on this screen: the map is the level select.
- A level: an editorial column on the left (level tag in the project's colour · category, name, statement, intro, quiet label/value facts, the CTA) and the work on the right, on a raised plate at its own aspect ratio (never cropped) with a faint haze of the project's colour. Words and work share one baseline, six tiles up: the words clear his ? block, the work rests on a floating brick ledge. No background numerals.
- CTA (`.journey-cta`): a paper block with the arrow set into it as its own dark key; the key turns yellow and the arrow nudges on hover, and the face travels its full edge when pressed.
- Each screen's pipe stands four tiles ahead of him (the next thing he jumps), never on a panel edge.
- Short screens tighten the column's rhythm (≤860px tall) and widen it (≤680px); large displays (≥1920 × 1000) scale its type up. In the rail every work sits bottom-aligned in a shared slot so the words line up across cards.

### World clear and the way down (`PinnedJourney.tsx`, `WorldClear` in `CaseLevel.tsx`)

- The finish: "World 1 / clear." on the levels' six-tile baseline at the left, the pole at 62%, the exit pipe at 92%, faint hills along the ground. When he reaches the pole, `data-clear` goes on the finish panel and CSS plays the moment: the title rises, the six level pips fill in their projects' colours one by one, the pole's ball flashes, three small pixel fireworks go off above it, and "Next · Power-ups" appears. Scrolling back resets it.
- He hops the block at the pole's foot on the way past (it joins the pipe arcs). After the finish rest, scrolling on walks him to the exit pipe, hops him onto it and sinks him into it (`state.sink`, a clip-path cutting away the part inside the pipe). The end of the pin is a rest (`exit`), so snapping never strands him halfway.
- The HUD reads "World 1 · Clear" with every level cleared.

## Expertise: power-ups (`src/powerups/`)

An underground room directly beneath World 1's ground: when the journey unpins, the ground scrolls up and the room's ceiling (the same ground tiles) follows it, with the exit pipe continuing through it at the same 92%.

- Scroll-in (scrubbed, reversible): the ceiling cools from the ground's brown to underground blue (`--under`); four ceiling bricks drop one after another and turn into ? blocks; the labels appear. Once the room settles (`top 20%`): the power-ups rise out of their blocks and float, and he drops out of the pipe (narrow screens: walks in from the side). Leaving back upwards resets it.
- Power-ups: original 16 × 16 pixel art (`sprites.ts`: mushroom, fire flower, star as grids; the leaf rasterised around its midrib), shown at twice the room's pixel scale above blocks that hang at different heights. Hover/focus lifts an item into its own light.
- Choosing one: he runs under it (walk cycle by distance, capped at 0.7s) and hops to bump the block; the block is spent, the item powers up with a burst of sparks, the room takes its colour, and the left column becomes its detail. Same block, the back keycap or Escape returns to the four; focus goes back to the block. Reduced motion: no scrub, no run, the detail opens at once.
- Detail (`content.ts`): category (Product design, Product development, Branding & creative direction, Engineering), abilities, a commercially focused summary of at most four lines on desktop, SureSay's process as steps (product design only), and tools ending in "AI Tools" where any are listed. No related work, quotes or case-study attributions. The room splits evenly on desktop and the detail is capped at `40rem`, so the summaries keep to four lines at 1920.
- Layout: ≥1024 a 5 : 7 split (6 : 6 up to 1440), words left and the arena right; the detail tightens below 820px tall. <1024 stacked: words, then a fixed-height arena; the larger pixel scale from 768.

## Testimonials (`src/testimonials/`)

A deliberate change of register after the underground: editorial, quiet, no pixel art.

- Transition: just below the power-ups floor the section starts in night and turns to paper as it scrolls in (`--mix`, 0 → 1 between `top 90%` and `top 45%`, scrubbed; 1 at once with reduced motion). Every colour in the section derives from `--fg`, `--bg` and `currentColor`, so type and rules turn with it. The one game nod is the eyebrow's two controller ports, player 2 lit.
- Headline (exact copy): "Good games" and "great people." in the display face on a diagonal (flush left, flush right) with "are better with" set small in the sans in the step between.
- Quotes: one featured (index in the margin, quote large in the sans with a display-face mark hung outside the measure), then the rest in a row of three under hairlines, attributions aligned along the bottom. Stacked below 1024; on phones the mark sits above the quote.
- Content (`content.ts`): every entry is a placeholder and is written as one ([Testimonial placeholder], [Client name], [Role / Company]). Attribution closes up around missing fields; without an approved `avatar` a neutral tile is shown (initials only for real names). The `featured` entry is set large.

## Contact and footer (`src/finale/`, details in `src/site/contact.ts`)

- **Contact, the destination.** The hero's sky again (a short paper-to-sky fade at the top), the level's ground, a faint ridge, two clouds, and an original pixel castle on the right (`castle.ts`, cut from the level's own brick tile, with a cut-out arched door). As the section scrolls in (scrubbed, reversible), Mario walks in from the left to the door, pauses, and goes in. The doorway lights up and the flag rises. With reduced motion it is shown still: him at the lit door, flag up. The headline is set in the hero's paper-ink style as a stair down towards the castle. Copy and the CTA (block button, accent) hang from the last step. Secondary links are a quiet row.
- **Footer, the signature.** Night. "Game Over?" in paper ink; "Not Quite." answers it, offset right, in block yellow. A minimal row: the availability module (a green pixel status light with a stepped ping, "Open for new projects", and "Got something worth building? I’m listening." ending in an underlined "Let’s Connect" that opens the shared contact modal, followed by a blinking yellow cursor), Index (scrolls to each section), Elsewhere (email and socials), and "Restart from World 1" (smooth scroll to the top, instant with reduced motion; focus returns to the hero's brand link). SPHELUM spans the full width in the display face (112.5% stretch), with two framed films from the wall set into it: Aura (website, −4°, on the S) and Grouby (app, +2.5°, against the M). Each frame is a paper mat with a hairline and a contact shadow. On phones the frames sit as a tilted pair under the name.
- **Contact.** Every conversation-starting button (nav, Wall closing, Contact section, footer "Let’s Connect") calls `openConnect()` in `src/connect/connectLink.ts`; SiteNav renders the one modal. Draft progress survives closing. Overlays lock scroll on `body`, not `html`: locking `html` makes `body` (which has `overflow-x: hidden`) its own scroller and the page jumps to the top. Email links stay direct `mailto:` links; the footer one carries a prefilled subject and body (`emailDraft` in `src/site/contact.ts`).

## Site navigation and Works (`src/site/SiteNav.tsx`, `WorksOverlay.tsx`, `site-nav.css`)

- **The bar:** fixed over the whole page, in a 1fr / auto / 1fr grid, so the Sphelum mark (`public/brand/sphelum.png`, white, at its own proportions) sits on the viewport's centre line. The left side has quiet section links (`sections` in `site/contact.ts`): About (the Wall of Fame), Works (the case-study journey), Expertise, Testimonials and Contact. The current section is marked with a lit yellow block. Works and Let's connect sit on the right. Below 1100px the links fold into a Menu; on phones, the Works button joins that menu as "All works". A link slides the bar away for the trip, so the section arrives with nothing over its top. Both actions are small pixel-notched blocks: Works is an outline with a four-cell icon and a project count; Let's connect is block yellow and scrolls to Contact.
- **Behaviour:** always shown near the top (48px). Scrolling down more than 10px hides it; scrolling up shows it, and it hides again after 2.4s unless the pointer or focus is on it. Away from the top it gets a dark translucent ground so the white mark reads over the paper sections. With reduced motion it fades instead of sliding.
- **Works:** an archive overlay listing number, thumbnail, name, category and destination. "On the level" lists the hero's five; choosing one returns to the top and sends Mario to its block (`site/heroLink.ts` connects the two). "Archive" lists the rest; those with a case study open it in the journey, and the others are listed without a link. It is a modal: focus is trapped, Escape and clicking outside close it, and the page behind does not scroll.
- **Hero:** shows `featuredProjects` (Aura, Grouby, Noma, SureSay, Dreamfund) on its five blocks. All five have a journey level, so VIEW CASE STUDY always leads somewhere. The disabled state remains for any future featured project without one. Nuvia stays in the Works archive.

## Let's connect (contact modal)

- **Entry:** the nav's Let's connect button opens `src/connect/ConnectModal.tsx` (lazy-loaded). Words and choices live in `src/connect/content.ts`; keep the ids, which the server also reads.
- **Two paths:** Book a call embeds the real Calendly page (`CALENDLY_URL`) as an iframe with Calendly's inline-embed parameters, with no script and no fake calendar. Tell me about your project is the progressive enquiry (`EnquiryFlow.tsx`): intent → services (skipped for "Something else"; ordered by intent, with suggestions tagged) → description → stage → timeline → about → review. Single-answer steps move on as soon as they are answered; number keys pick answers; any line can be edited from the review. The draft survives closing the modal and is cleared once sent.
- **Sending:** POST `/api/enquiry` → `server/enquiry.ts`, which runs as `api/enquiry.ts` on Vercel and as Vite middleware in dev/preview. Delivery uses Resend (`RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM`) and/or `ENQUIRY_WEBHOOK_URL`; see `.env.example`. These are server-only variables. The success screen appears only after the server confirms delivery. A failure keeps the answers and offers Try again (the same enquiry id, so a retry is delivered once) plus the direct email address.
- **Protection:** server validation, a honeypot field, a minimum completion time, a per-address rate limit, a Resend idempotency key, and an in-page guard against double clicks.

## Phones (639px and below)

- **Case-study rail:** one level fills the frame (the next waits fully off-screen). The level tag and category are stacked, the facts form a ruled ledger (Role across the top, then Platform and Year), and the CTA is full width. The floor below is one band: ← and → keys stand on the bricks at each end, the character walks between them as the levels pass, and the level count sits above. Tablet and desktop are unchanged.
- **Hero pad:** reads ← previous / → next, matching the level's left-to-right movement. Larger screens keep ↑ / ↓.
- **Closing headline:** the paper ink is applied per line (`.wall-closing__line`), not on the heading. Safari/iOS doesn't paint `background-clip: text` into transformed children, which made the animated lines invisible on iPhones.
- **Full-stop character:** `max-width: none` on `.wall-closing__hero`. The global canvas `max-width: 100%` was squeezing him to the stop's width.
