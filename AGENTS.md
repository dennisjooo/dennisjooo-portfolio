# Design System & Project Guidelines

This document is the source of truth for design direction, technical patterns, and durable agent memory for the Dennis Jonathan Portfolio.

The repo is a Turborepo + pnpm monorepo. Code paths in this file are relative to `apps/web/`.

## 1. Core Aesthetic: Cool ink on paper

The site is austere editorial greyscale: type and hairlines on paper, not posters, glass, or shaders. Colour, type-scale and motion variables live in [`app/globals.css`](apps/web/app/globals.css).

- **Keywords:** Editorial, austere, greyscale, hairline, restrained.
- **Vibe:** Cool ink on paper.
- **Texture:** None on the site. No noise overlays, grain, mix-blend, or glow; the floating header's blur is the one exception.
- **Corners:** Square everywhere (one rule in `app/globals.css`), including `rounded-full`.
- **Direction:** Geist on pure white paper with true black ink (`#000`); dark mode is black paper. Admin shares the same tokens at higher density.

## 2. Typography Strategy

Contrast comes from size and face, not decoration.

### Primary Pairing

- **Name / Headlines:** _Geist Serif_ (upright, via `font-serif`; it ships no italic, so never add `italic` to it).
  - _Usage:_ Hero name lockup, section titles, nav mark, footer copyright. Solid `text-foreground`, no mix-blend.
  - _Scale:_ Rem steps (`text-7xl`–`text-9xl` in the hero) or the clamp tokens (`--text-display`, `--text-section`). No raw `vw` font sizes outside those clamps.
- **Body / UI / labels:** _Geist Sans_ (via `font-sans`). Labels are sentence case, untracked, one step smaller than body.
- **Code / figures:** _Geist Mono_ (via `font-mono`). Dates, place lines, kbd, skill names, and other figures. Not body copy or section titles.

### Styling Rules

- **Display text utility:** Use `text-display` for emphasized headings (maps to `text-foreground`).
- **Alignment:** Edge-aligned type. Hero is settled: the name on two lines, a hairline, then tagline and location in mono (from `lib/constants/site.ts`). No typing, marquee, or scroll cue.

## 3. Layout & Motion Patterns

### SectionShell

All landing sections (except About's scroll container) use `SectionShell` from `components/shared/layout/SectionShell.tsx`:

- **Default spacing:** `py-24 md:py-32`
- **Compact spacing:** `py-24` (Blog, Contact). Contact is a centered lockup with an icon row.
- **Inner container:** `container mx-auto px-6 max-w-7xl`
- **Full bleed:** Avoid.

About keeps its GSAP pin/scrub outer wrapper but uses the same inner container classes via `sectionInnerClasses`. Slides come from `site_config.about_sections` JSON (id + title + body, 1–6 items), edited at `/admin/about`.

### Landing Order

Hero → About (`#about`) → Work Experience (`#work`) → Blog (`#projects`) → Skills & Stacks (`#skills`) → Contact (`#contact`).

Skills is a typed list: serif category names with mono skill rows. Desktop swaps the list on hover/focus; mobile is an accordion (`AccordionPanel` + `useAccordionAnchor`).

### The "Peel" Effect

The site uses a vertical stacking context to create depth.

1. **Sticky Hero:** The Hero section is `position: sticky; top: 0; z-index: 0;`.
2. **Content Stack:** The main content container is `relative; z-index: 10;` with `bg-background`.
3. **The Reveal:** As users scroll, the content slides _over_ the Hero (like a card deck).
4. **Recede:** GSAP scrubs `#home-hero-foreground` to `scale: 0.98`, `opacity: 0.88` (no blur) in `components/landing/home/HomeEffects.tsx`. Skipped below 768px and under reduced motion.

### Smooth Scrolling

- **Engine:** `Lenis`, public pages only. Not started below 768px, on touch devices, or under reduced motion, so code must work without it. Reach it only through `lib/motion/lenis.ts` (`getLenis`, `pauseScroll`).
- **Integration:** GSAP `ScrollTrigger` is synced with Lenis to ensure animation frames match the scroll position perfectly.

### Animation Policy

- **CSS keyframes:** Small fades (`animate-fade-in*` in `app/styles/animations.css`, `animate-skill-row-in` in `app/globals.css` `@theme`). The hero itself stays still.
- **Framer Motion:** Section entrances, card hovers, and micro-interactions. Import `m` and shared variants from `@/components/motion` (`LazyMotion`); use `useMotionSafe` / `useInViewReveal` so reduced motion is respected.
- **GSAP:** Scroll-driven effects only (hero peel, About pin/scrub). About scroll distance scales with CMS section count via `lib/constants/aboutScroll.ts`.
- **Page transitions:** Opacity crossfade (`PageTransition`), off under reduced motion; avoid wipe-up plus fade combinations.

### Shots

- **Routes:** `/shots` and `/shots/[id]` in `app/(shots)/`, under the shared chrome (`ShotsShell`). Admin lives at `/admin/shots`, built on the same admin list factory as other entities. Gallery sort is a dropdown on the hero title row.
- **Public reads:** The gallery, shot pages (including previous/next), sitemap, `llms.txt` and search all use the one cached list in `server/shot/active-shots.ts`, so ordering lives there. tRPC `shots.*` is admin only.
- **Photo viewer:** Blogs, the markdown preview and shots share `PhotoPreviewProvider` (react-photo-view). Keep it outside swipe handlers, because portal events bubble through React.

## 4. Component Guidelines

### Navbar

- **Shared floating header:** `NavbarClient` serves portfolio and shots (rendered by `SiteChrome`, which `PublicShell` and `ShotsShell` wrap). Centered, `max-w-2xl`, `h-11`, bordered, `bg-card/85` with backdrop blur; DJ mark (links home), command trigger, theme toggle. No section-link row (palette + mobile menu cover that).
- **States:** Past the hero it hides on scroll down (`inert`) and returns on scroll up (`/`, `/blogs*`, `/shots*`).

### Identity Motif

- Viewfinder (`ScaffoldMark.tsx`) on the home name lockup only. Photographs and every other heading stay unframed; no fake camera HUD.

### Section Headers

- **About:** Static header (`animated={false}`) — GSAP controls the section.
- **All other landing sections:** Animated header (default `animated={true}`).
- **Pattern:** Geist Serif title, sentence case. No number, no rule.

### Footer

- Centered and compact: serif copyright over a mono place line. Hairline on top. Keep the shift-click copyright easter egg.

### Mobile Considerations

- **Alignment:** Prefer left-aligned type on small screens.
- **Scale:** Hero type stays on the rem scale; do not reintroduce `vw`.

### Scroll Components

- `ScrollToTop` — Resets scroll on Next.js route change
- `BackToTop` — Floating button shown after scrolling 300px

## 5. Technical Stack

- **Framework:** Next.js 16 (App Router)
- **Package / folder:** root `profile-page` (Turborepo, pnpm), Next app `web` in `apps/web`, workspace folder `portfolio`
- **Styling:** Tailwind CSS 4 (CSS `@theme` in `app/globals.css`) with semantic tokens (`bg-background`, `text-foreground`, etc.)
- **Motion:** GSAP + Framer Motion + Lenis
- **Fonts:** the `geist` package via `app/fonts.ts` (Geist Sans, Geist Mono, Geist Serif; Serif is not on Google Fonts). Tailwind maps `font-sans` / `font-mono` / `font-serif` to `--font-geist-sans` / `--font-geist-mono` / `--font-geist-serif`. The favicon, apple icon and OG images use Geist Serif too, from a TTF copy in `lib/og/fonts/` loaded by `lib/og/serifFont.ts` (next/og cannot read woff2)
- **Auth / data:** Clerk, Neon Postgres, Drizzle ORM, Cloudflare R2 for media
- **Media storage:** one R2 bucket. Folder names live in `lib/storage/paths.ts` (`blog/{slug}/`, `work/`, `certifications/`, `profile/`, `shots/`), URL and origin checks in `lib/storage/urls.ts`, server access in `lib/storage/r2.ts`. Stored SVGs are proxied through `/api/blob-media` (sandboxed by CSP) via `publicImageSrc`
- **Cache and cleanup:** Cached content reads share one tag; every content write calls `revalidateContent`. Media cleanup is server-side only, after the database write (`deleteInBackground`); clients never delete
- **Auth boundary:** `proxy.ts` (Clerk) protects `/admin` and sends the nonce CSP on `/admin` and `/shots`; writes go through `protectedProcedure` (or check `auth()` in route handlers). Every Clerk user is an admin, so Clerk sign-ups must stay Restricted
- **Build pipeline:** `bump-version.mjs` → `next build`; date-based versioning. `llms.txt`, `llms-full.txt` and `/blogs/<slug>.md` are route handlers over the cached content reads, so content writes refresh them through `revalidateContent`
- **Hygiene:** `pnpm check` runs lint, typecheck, knip, and format:check. There is no test suite
- **Analytics:** Vercel Analytics and Speed Insights gated on `VERCEL=1`

## 6. Domain Vocabulary

The same content entity uses different names by layer. Use this table when naming files, routes, or UI copy:

| Layer            | Term                        | Notes                                                         |
| ---------------- | --------------------------- | ------------------------------------------------------------- |
| Database / API   | `blogs`                     | Table name and REST endpoints                                 |
| Type field       | `type: "project" \| "blog"` | Discriminator on each row                                     |
| Public URL       | `/blogs`, `/blogs/[slug]`   | Route path                                                    |
| Nav section id   | `"projects"`                | Homepage anchor for featured work                             |
| Component prefix | `Article*`                  | Public article chrome (`ArticleContent`, `ArticlePageClient`) |
| Admin UI label   | "Blogs & Projects"          | Display copy only                                             |

**Rule:** DB entity is always `blogs`. Display label varies by `type` field. Do not rename the table or URL without a migration plan.

## 7. Content & Data Layers

| Directory        | Purpose                                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| `lib/content/`   | Static content and fallbacks (nav, skills, about defaults, contact links)        |
| `lib/constants/` | Site identity and copy (`site.ts`), cache, blog status, scroll tuning, icon maps |
| `lib/data/`      | Server-only DB fetchers with caching (`blogs.ts`, `site.ts`)                     |
| `lib/db/`        | Drizzle schema, queries, shared pagination (`paginate.ts`) and reorder           |
| `lib/storage/`   | R2 client, folder names, URL checks and the browser upload call                  |
| `lib/utils/`     | Framework-light helpers; hooks live beside the feature that uses them            |

Shots keep their own layers: `schemas/` (zod contracts), `domain/` (shot types and rules), `server/shot/` (service), `data-access/` (raw `pg` on the `shot_log` schema, created before the first query), `server/` (also tRPC, uploads, logging) and `config/` (env and limits). New table and column names are full snake_case.

Shot deletes only accept keys under `shots/`.

## 8. Icon Libraries

- `@heroicons/react` — Admin UI, plus a few public spots (certification card, preview banner)
- `lucide-react` — Command palette, navbar, shared UI primitives, some admin table chrome
- `react-icons` — Contact links (via `lib/constants/contactIcons.ts`), theme toggles

## 9. Admin & Code Organization

- Admin entities are declared once in `components/admin/hooks/adminEntities.ts`; list, new and edit pages come from `components/admin/factories/`, columns from `components/admin/columns/`
- Motion variants live in `components/motion/`
- Landing uses shared `SectionShell` layout primitive

## Learned User Preferences

- Plan multi-step work before implementing; execute full plans without editing attached plan files
- Split substantial changes into smaller, logical commits when asked
- Extend existing UI patterns rather than wholesale redesigns; revert or iterate when a design direction is rejected
- Deslop branches: remove AI comments, defensive code, and style drift
- Run `pnpm check` as ongoing hygiene before commits
- Unified SSR flashing loader for initial page load, not a separate 0→100% client progress bar
- Only create git commits when explicitly asked
- Keep code diffs minimal and focused; do not add unrelated changes
- Easter eggs should be subtle and discoverable (console hints, command palette, hidden copy)—not flashy overlays or Konami effects
- Toast editorial labels use Geist Sans semibold sentence case, not mono or tracked caps; body uses sans or Geist Serif for playful; top-right placement with clear label/body hierarchy
- Command palette should keep stable height while typing/filtering; overlay may blur, panels stay solid paper
- Use `:focus-visible` on controls; do not leave a persistent ring after mouse click (`:focus` without `:focus-visible`)

## Learned Workspace Facts

- This file (`AGENTS.md`) holds the design direction, agent memory and technical patterns; there is no separate design doc
- Skill icons load from `cdn.simpleicons.org` (slugs in `lib/content/skillContent.ts`)
- Site toasts use `SiteToaster` + `siteToast` (`components/shared/feedback/SiteToaster.tsx`, `lib/ui/siteToast.ts`); greyscale paper, no Sonner `richColors`
- Easter egg secrets live in `lib/easter-eggs/` registry with `localStorage` unlock tracking
- Sonner `theme` must sync with next-themes `resolvedTheme`; avoid `::before`/`::after` on toast shells (use inset box-shadow, `expand={false}`)
- SSR loader critical CSS in `app/ssrLoaderAssets.ts` must use `var(--font-geist-serif)` so the mark matches the hero's Geist Serif
- About landing slides are CMS JSON on `site_config.about_sections` (not four named columns); public fallback is Hello / Craft / Interests in `lib/content/aboutContent.ts`
- Prettier uses `prettier-plugin-tailwindcss` and `prettier-plugin-packagejson` (see `.prettierrc`)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
