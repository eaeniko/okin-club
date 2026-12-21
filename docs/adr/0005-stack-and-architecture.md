# 0005 Stack and architecture: okin.club on Next.js and Vercel, static first, with no API of its own

- Status: accepted
- Date: 2026-12-19
- Related spec: none (trail item F0.8)
- Supersedes: none
- Review on: before the waitlist spec (MVP step 3), before the site shows an ad, a price or a paid plan,
  when the public profiles come in (P-010), or if a page misses the performance targets below

## Context and problem
Which framework, hosting, data, email and API style does okin.club use? The site is the front door of
the Okin ecosystem (`docs/product.md`): an "Under construction" page, then a visual landing (the idea,
the products, the roadmap, the news; English and pt-BR; dark mode), then a waitlist form (MVP step 3).
Later it may show public profiles at `okin.club/name`, read from the hub's public API (P-010). The hub
(`app.okin.club`) and the login (Okin ID) live in their own repositories (P-003, F0.7), so okin.club has
no login. The `okin.club` hosting project already exists on Vercel and builds from this repository
(P-005).

## Decision drivers
- The same ecosystem as the other Okin apps (hub, Okin ID, products), on the hosting already in place
  (owner, 2026-12-19).
- Addresses can grow (public profiles, later features) without a move to another framework (owner).
- Performance matters even on a landing (owner): it is the first impression of Okin, mostly on phones.
- A small attack surface: a public site run by one person, who applies security updates by hand.
- No cookies, analytics or third-party scripts (`docs/privacy.md`); English first, pt-BR from the first
  page (ADR 0003).
- No abstraction "for the future" (`docs/architecture.md`).

## Options considered
- A. Next.js 16 (App Router), static first, on Vercel.
- B. Astro 7 on Vercel: static by default, a server only on the routes that ask for one.
- C. Plain static HTML built with Vite.

## Decision
Chosen option: "A. Next.js 16 (App Router), static first, on Vercel", because it is the framework of the
rest of the Okin ecosystem, the hosting already runs there, and a dynamic page (the public profiles) or
an API is one more folder instead of a migration. Claude recommended B; the owner chose A (2026-12-19),
with the performance rules below written down so the cost of React stays measured.

### Stack
Exact versions are picked in trail item F1.3, from the registry, only releases at least 7 days old.

| Layer | Choice | Note |
|---|---|---|
| Language / runtime | TypeScript (strict), Node 26, pnpm 11 | `.node-version`, `packageManager` |
| Framework | Next.js 16 (App Router) + React 19 | latest `next` was 16.5.3 on 2026-12-19 (registry) |
| Styles | Tailwind 4 (`@theme`), values from `DESIGN.md` | token names: P-004 |
| Validation | Zod 4: environment variables (`src/env.ts`), content files and, from step 3, the waitlist input | — |
| Languages | No i18n library: Next's official pattern (`app/[lang]`, one JSON dictionary per language, `generateStaticParams`) | revisit with a third language or plural rules |
| Tests | Vitest + Testing Library; Playwright for end-to-end | A06 |
| Lint | ESLint 10 + `eslint-config-next` + typescript-eslint + `eslint-plugin-jsx-a11y` + Prettier | F1.5; kit correction 7 |
| Hosting | Vercel, Hobby plan, Git integration | the existing project (P-005) |
| Database | None | see "Data" |
| Email | Resend, from MVP step 3 | see "Email" |
| Authentication | None: okin.club has no login | F0.7 |

### API: none of its own
"Who calls it?" (`docs/architecture.md`): today only the site's own pages, and they read content files
at build time.
- MVP step 3: the waitlist form calls one Server Action of this app (validate with Zod → limit →
  execute → minimal answer), not a separate API. Its spec covers abuse and the negative tests.
- Public profiles (P-010): okin.club consumes the hub's public API; it does not serve one.
- A REST API (Route Handlers under `/api/v1/`, with an OpenAPI contract generated from the Zod schemas,
  A04) only when a second caller exists: another Okin product, a mobile app or a third party. In Next it
  is a new folder of the same app.

### Rendering and performance
- Every page is prerendered at build time (static). A page that needs data on each request (e.g. a
  profile) is its own decision, in its spec.
- Server Components by default; `"use client"` only in the smallest interactive component. The language
  selector is plain links.
- No proxy (`proxy.ts`, formerly middleware) running on every visit while a build-time or
  `next.config` alternative exists.
- No third-party script, font CDN or embed (also `docs/privacy.md`). Fonts with `next/font`,
  self-hosted, at most 2 families. Images with `next/image` (AVIF/WebP), width and height set, `priority`
  only on the image that is the largest element on screen (LCP); the logo as an optimized SVG.
- Targets on every page, measured on mobile: Lighthouse Performance ≥ 95; LCP ≤ 2.5 s, INP ≤ 200 ms,
  CLS ≤ 0.1 (A12 asks for 90; raised to 95 because the owner made performance a priority).
- `next analyze` reviewed before every production deploy and whenever a dependency enters the browser
  bundle.

### Languages and addresses
- The language lives in the path, never in a cookie: English at the root (`okin.club/`), pt-BR under
  `/pt`. The exact routing is in the "Under construction" page spec.
- **Changed on 2026-12-20 (owner, spec 001):** pt-BR moved from `/pt-br/` to the shorter `/pt`, before any
  page was live there; `/pt-br` redirects to it. `<html lang>` and `hreflang` stay `pt-BR`. The same spec
  postponed the hash-based Content Security Policy expected below to P-033, before any form.
- `en`, `pt` and `pt-br` join the reserved-name list of P-010, because the public profiles will share the
  root path.

### Hosting: Vercel Hobby
- Hobby is for non-commercial use only: no financial gain for anyone involved, which includes ads
  (AdSense), announcing a sale and affiliate links; asking for donations is not commercial (Vercel fair
  use guidelines, A24).
- Today okin.club shows no ad, price or paid plan, so Hobby fits. `ads.txt` (P-006) only authorizes the
  domain; it shows nothing.
- **Before** the site shows an ad, a price, a paid plan or an affiliate link, the project moves to a Pro
  team (US$ 20 a month per seat, A24 on 2026-11-04) with Spend Management and "Pause Production
  Deployments" on (kit correction 18). Costs and the spending limit: F0.9.
- Environments: `main` → Production; pull requests → Preview, behind Vercel Authentication (Standard
  Protection); local → Development (F2.2, F2.9).

### Data: no database in MVP steps 1 and 2
- The products, the roadmap (`roadmap.json`) and the news are files in this repository, read at build
  time and validated with Zod, so a broken entry fails the build instead of the page.
- The waitlist spec (step 3) decides whether it needs storage of its own: double opt-in tokens kept as
  hashes and a per-email sending limit need somewhere to live, and A25 recommends keeping the list in our
  own Postgres so the email provider can be swapped. If it does: Neon Postgres, production in a project
  separate from preview and development, the region chosen in that spec, with its own ADR and
  `docs/privacy.md` updated in the same pull request. Until then, trail items F2.3 and F2.4 are not
  applicable.

### Email: Resend, from MVP step 3
- Sent from a dedicated subdomain, `mail.okin.club` (kit correction 28); SPF, DKIM and DMARC in F2.8.
- Every send goes through one server-only function, `sendEmail()`, over the API (log and idempotency
  key). The API key has sending access to that domain only, is stored as a Secret, and differs between
  production and the other environments.
- Free plan while it fits (100 emails a day); Pro in the launch month, or a queue that respects the daily
  limit (A25).
- No open or click tracking.

### Rejected alternatives (don't reopen without a new fact)
- B. Astro 7: Claude's recommendation (the knowledge base calls it the simplest choice for a content
  site; it sends almost no JavaScript; no server until step 3). The owner chose A: a second framework
  next to the rest of the ecosystem, and a site that grows into an app (profiles, later features) would
  face a bigger move. New fact that reopens it: a page below Lighthouse 90 on mobile while following the
  rules above.
- C. Plain HTML with Vite: no language routing and no server for the waitlist; step 3 would become a
  patch.
- An API now, "for when it grows": no caller exists, and an empty API is surface to protect and test
  with no use (A04). It comes with the second caller.
- An i18n library (next-intl) now: two languages fit the official pattern. It comes with a third
  language or plural rules.

### Consequences
- Good, because one framework covers the Okin apps, and profiles or an API are new folders, not a
  migration.
- Good, because static pages run no code on each visit: fast, light on the Hobby quotas, and little to
  attack.
- Bad, because Next always sends the React runtime to the browser, even on a static page; the
  performance rules exist to keep that cost measured.
- Bad, because Next.js has frequent security releases (the critical React Server Components flaw of
  December 2025, CVE-2025-55182, reached App Router apps in their default setup). Dependabot and the
  security advisories (F5.13) are mandatory, and a critical Next.js release is applied the same day.
- Bad, because a strict Content Security Policy with a nonce makes every page dynamic (A12); static pages
  need a hash-based policy, decided in the "Under construction" page spec (B04).
- When to revisit: an ad, price, paid plan or affiliate link (→ Pro first); the waitlist spec (database
  or not); a page below Lighthouse 90 on mobile under these rules (→ reopen B with the measurement);
  Vercel costs above the F0.9 limit; a second caller for an API.

### Confirmation
- Lighthouse (mobile) on each page in the pull request that changes it; `next analyze` before each
  production deploy.
- Every review checks `grep -rn '"use client"' src`: leaf components only.
- No `<script src>` from another origin and no `fonts.googleapis.com`, checked in review and, once the
  page spec sets it, by the Content Security Policy.

## Sources
- `next` and `astro` versions: npm registry, read on 2026-12-19 (`next` 16.5.3, `astro` 7.5.2).
- Vercel Hobby, fair use and Spend Management: knowledge base A24 (official docs read on 2026-11-04).
- Resend limits and the email rules: knowledge base A25 (official docs read on 2026-11-04).
- Performance targets and Next.js rendering rules: knowledge base A12 (Core Web Vitals thresholds).
- The React Server Components flaw: CVE-2025-55182 (React blog, 2025-12-03).
- Languages without a library: Next.js internationalization guide,
  https://nextjs.org/docs/app/guides/internationalization
