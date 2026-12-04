# The Sphelum CMS (/admin)

The admin at `/admin` edits the portfolio's projects, case studies, testimonials, homepage sections, navigation, button labels, contact details and site settings, plus a media library. Content lives in **Supabase** (Postgres, Auth and Storage).

## How it fits together

| Piece | Where | Notes |
| --- | --- | --- |
| Database, access rules, storage bucket | `supabase/migrations/0001_cms.sql` | Run once. |
| Public site reads content | `src/cms/public.ts`, `src/cms/apply.ts` | Plain `fetch` with the public key; can read only the `published_entries` view. |
| Bundled content (fallback + import source) | `src/cms/bundled.ts`, `src/cms/copy.ts` | With the CMS off, slow or unreachable (2.5 s), the site shows its built-in content. |
| Admin app | `src/admin/` | Its own chunk: visitors never download it. |
| One-time import | `scripts/cms-seed.mjs` (`npm run cms:seed`) | Copies today's content and lists `public/media`. |

- **Drafts and publishing.** Every record keeps a working copy (`draft`) and a live copy (`data`).
  - Save draft, Preview, Publish, Unpublish, Discard changes, Archive/Restore, Delete, and Publishing history (load any published version back as the draft).
- **Preview.** Opens the page with `?preview`. The signed-in admin's session reads drafts there, and a yellow bar says so. No one else can read drafts: the database refuses them.
- **Security.**
  - Row-level security on every table. Only users listed in `admins` can read or write content.
  - Owners also manage the admin list.
  - Storage writes are admin-only.
  - The service-role key is used only by the import script on your machine.
  - Hiding `/admin` is not relied on. It is also `noindex`.
- **Case studies.**
  - A case study is linked to its project, and appears only when both are published.
  - Project cards, the Works list and Selected work link to it automatically.
  - "View the live site" appears only for projects with a live website set.
- **Media.**
  - Uploaded photos are exported in the browser as WebP at 800/1400/2000/2600 px (never upscaled), the same format the site's own images use.
  - Videos keep their file, plus a poster from the first frame.
  - Files bundled with the site appear in the library as *Bundled*: they can be described and organised there, but not replaced or deleted.

## Temporary local sign-in (before Supabase)

> **Not production authentication.** A stand-in so /admin can be explored on your own computer
> before Supabase is connected. Remove it before the site goes live.

- Runs only under `npm run dev`; it isn't in the production build (`vite build`), and a deployed
  site without the Supabase variables shows the setup screen instead.
- The email and password live in `.env.local` (git-ignored) as `ADMIN_DEV_EMAIL` and
  `ADMIN_DEV_PASSWORD`, and are checked by the dev server (`server/adminDev.ts`), never in the
  browser. Restart `npm run dev` after changing them.
- A successful sign-in sets an HttpOnly, signed session cookie for 7 days; signing out clears it.
- Content and uploads are saved in `.cms-local/` (git-ignored). The first visit fills it from the
  site's current content. The public site doesn't read it, so Preview, password changes and inviting
  admins are hidden until Supabase is connected. Delete `.cms-local/` to start again.

**Removing it once Supabase is set up:** delete `server/adminDev.ts`, `src/admin/localDb.ts`,
`localAuth` in `src/admin/auth.ts`, the `adminDevEndpoint` plugin in `vite.config.ts`, the
`ADMIN_DEV_*` lines in `.env.local`, and `.cms-local/`. With the Supabase variables set, the admin
already uses Supabase Auth and ignores all of the above.

## Setup (once)

1. **Create a Supabase project** at supabase.com (free tier is fine).
2. **Run the migrations:** Supabase → SQL Editor → paste `supabase/migrations/0001_cms.sql` → Run, then the same with `0002_tighten_access.sql` and `0003_api_grants.sql`.
3. **Create your login:** Supabase → Authentication → Users → *Add user* (email + password, auto-confirm).
4. **Add the keys** to `.env.local`. They are under Project Settings → API:
   ```
   VITE_SUPABASE_URL=https://<ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   SUPABASE_SERVICE_ROLE_KEY=<service_role key>   # import only — never VITE_, never in Vercel
   ADMIN_EMAIL=<the email from step 3>
   ```
5. **Import the current content:** `npm run cms:seed`. It makes `ADMIN_EMAIL` the owner and publishes everything exactly as the site shows it now. Running it again is safe: it skips what is already there.
6. **Password reset links:** Supabase → Authentication → URL Configuration.
   - Set the Site URL to your domain.
   - Add `https://<your-domain>/admin` and `http://localhost:5173/admin` to the Redirect URLs.
   - Supabase's built-in email sender is rate-limited. For dependable reset emails, add your own SMTP (for example Resend) under Authentication → SMTP.
7. **Production:** in Vercel → Settings → Environment Variables, add only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then redeploy. `vercel.json` already serves `/admin`.

Sign in at `/admin`.

## Everyday use

- **New project:** Projects → *New project*. Fill in the title, category, short description and role, choose a thumbnail with alt text, then Publish. Feature it in the hero with *☆ Feature*.
- **New case study:** open the project → *Start a case study*.
  - In the builder, set Page settings (look, typeface, SEO), the Hero, then chapters and blocks. Add a block, reorder it with ↑ ↓, duplicate it with ⧉, or remove it with ×.
  - Publish. It goes live once its project is published too.
- **Homepage:** Homepage → Hero, Wall of Fame, Selected work, Power-ups, Testimonials intro, Contact, Footer, Section order. Each section is published on its own.
- **Testimonials:** Testimonials → New. Untick *Placeholder* for a real one; use *Visible* to show or hide it.

## Deliberate limits

- **Fixed in the code, not editable here:**
  - The Let's connect form's questions and where enquiries are delivered (server environment).
  - The Mario world and the fonts.
  - The four power-ups' structure.
  - The Wall of Fame's place. It always shows: the hero runs into it.
- **Page typefaces** are chosen from a curated list of Google Fonts already used across the case studies.
- **No raw HTML blocks.** Embeds are limited to YouTube and Vimeo links, for safety.
- **Section and project order** saves immediately; it isn't drafted.
- **A replaced upload** keeps its address, so pages show the new file after the cache expires (about a minute).
