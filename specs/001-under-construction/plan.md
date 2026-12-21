# Plan 001: "Under construction" page

- **Spec:** `specs/001-under-construction/spec.md` (approved on 2026-12-20). Read both.
- **Branch:** `feat/001-under-construction`
- **Goal:** replace the placeholder with the approved page, in English at `/` and Portuguese at `/pt`.
- **Execution:** the `implementer` agent, one task at a time; the main session reviews each result and looks
  at the rendered page.

## Global constraints
- Every text, address and header value comes from the spec, copied exactly.
- No `"use client"`, no `style` attribute, no `<style>` tag, no new package besides the two of the spec.
- Colors only through the `@theme` tokens. Files up to 300 lines, a screen function up to 100.
- Code, comments and tests in English; comments only for the why. Never edit `eslint.config.mjs`.
- Tests cite the criterion in the name (`"AC-2: ..."`). Each test fails before the code exists.
- Stage files by name. Never stage `.env.example` or the sandbox placeholders.

## Files
| File | Responsibility |
|---|---|
| `src/lib/locales.ts` | site address, languages, path and language tag of each one |
| `src/lib/security-headers.ts` | the response headers; `next.config.ts` imports it |
| `next.config.ts` | redirects, the rewrite of `/`, headers |
| `src/app/[lang]/layout.tsx` | root layout: `<html lang>`, fonts, metadata |
| `src/app/[lang]/page.tsx` | composes the page |
| `src/app/[lang]/dictionaries.ts`, `dictionaries/{en,pt}.json` | texts |
| `src/app/[lang]/_components/` | `logo.tsx`, `oki.tsx`, `app-crew.tsx`, `social-links.tsx`, `pause-motion.tsx` |
| `src/app/{sitemap,robots}.ts`, `favicon.ico`, `icon.svg`, `apple-icon.png`; `public/link-preview.png` | search and icons |
| `src/app/globals.css`, `src/app/motion.css` | tokens; animation |
| `playwright.config.ts`, `tests/e2e/*.spec.ts` | end-to-end tests against `next start` |

Removed: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/page.test.tsx`.

**Interfaces** (`src/lib/locales.ts`)
```ts
export const SITE_URL = "https://okin.club";
export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const LANGUAGE_TAGS: Record<Locale, string>; // en → "en", pt → "pt-BR"
export const LOCALE_PATHS: Record<Locale, string>;  // en → "/", pt → "/pt"
```
`src/app/[lang]/dictionaries.ts`: `hasLocale(value: string): value is Locale` and
`getDictionary(locale: Locale): Promise<Dictionary>`; both dictionaries share the `Dictionary` type.
`src/lib/security-headers.ts`: `securityHeaders(isDevelopment: boolean): { key: string; value: string }[]`.

## Tasks

### Task 1: addresses, languages and headers (AC-1 to AC-5, AC-7, AC-14)
- [x] `playwright.config.ts`: `testDir: "tests/e2e"`, Chromium only, `webServer` running `pnpm start --port 3100`
      with `reuseExistingServer: false`; script `"test:e2e": "playwright test"`
- [x] Failing tests, `tests/e2e/addresses.spec.ts`: `/` and `/pt` → 200 with the right `<html lang>` and
      `h1`; `/en` → 308 to `/`; `/pt-br` and `/pt-BR` → 308 to `/pt`, and following each one ends in 200
      after a single redirect; `/xx` and `/pt/xx` → 404; `Accept-Language: pt-BR` on `/` still gives English;
      no `set-cookie`, empty `localStorage` and `sessionStorage`
- [x] Failing test, `tests/e2e/security-headers.spec.ts`: `/`, `/pt`, `/xx` and `/ads.txt` carry the four
      headers with the exact values of the spec
- [x] Failing unit tests: `dictionaries.test.ts` (same keys, no empty text) and `security-headers.test.ts`
      (production has no `'unsafe-eval'` and no `http`; development adds only what `next dev` needs)
- [x] Code: `generateStaticParams` + `dynamicParams = false`; the `/` → `/en` rewrite in `beforeFiles`. The
      page shows the `h1` and the state line, unstyled
- [x] `pnpm build` lists `/en` and `/pt` as prerendered (AC-5)
- [x] CI: after Build, install Chromium (`pnpm exec playwright install --with-deps --only-shell chromium`) and
      run `test:e2e`, with the same `if` as the other steps
- [x] Commits: `test: add playwright`, `feat: serve the page in English and Portuguese`,
      `feat: send security headers`

### Task 2: the look, the links and the motion (AC-6, AC-10 to AC-13, AC-15)
The mockup generator with the exact shapes and sizes is `version_mix(crew)` in the session's scratchpad; its
path goes in the agent's prompt.
- [x] Failing tests, `tests/e2e/content.spec.ts`: every text of the spec's table; the four app names; exactly
      four app links and six social links, by exact address; the language link and its `lang`
- [x] Failing tests, `tests/e2e/motion.spec.ts`: the blink animation lasts 3 s and repeats forever, the glance
      runs once; pausing with the keyboard leaves no running animation (`document.getAnimations()`), and
      unpausing brings the blink back; the same with JavaScript off (computed `animation-name`); with reduced
      motion nothing runs and the control is hidden; focusing an app link opens its eyes
- [x] Failing tests, `tests/e2e/accessibility.spec.ts`: axe with the five tags on both pages; no horizontal
      scroll at 320 px; every link and the control take the focus with Tab and show an outline
- [x] Failing test, `tests/e2e/outside-requests.spec.ts`: no request to another origin, no
      `securitypolicyviolation`, no console error
- [x] Code: tokens and fonts (`next/font/google`, Unbounded and Fredoka, variable, latin); the app list is one
      labelled `<ul>` on the same grid row as the Oki (subgrid), below it on a phone; the pause control is a
      checkbox read by CSS `:has()`; pausing and hovering use `animation: none`
- [x] Commits: `feat: draw the under construction page`, `feat: animate the Oki with a pause control`

### Task 3: search, icons and link preview (AC-8, AC-9, AC-17)
- [x] Failing tests, `tests/e2e/search.spec.ts`: title, description, canonical and the three `hreflang` of each
      page; `og:*` and `twitter:card` = `summary`; every icon and the preview image answer 200 with an image
      type; `/sitemap.xml` has the two pages with alternates; `/robots.txt` allows all and names the sitemap;
      `/ads.txt` equals `public/ads.txt`
- [x] Code: `generateMetadata`, `sitemap.ts`, `robots.ts`; the icons copied from the brand kit
      (`kit/site/`: `favicon.ico`, `favicon.svg` → `icon.svg`, `apple-touch-icon.png` → `apple-icon.png`,
      `icon-512.png` → `public/link-preview.png`)
- [x] Commit: `feat: add search metadata, icons and link preview`

### Task 4: documents (main session)
- [x] `docs/system/site.md` (new); `DESIGN.md`, only what this page uses; `docs/architecture.md` (folder tree)
- [x] ADR 0005: dated note, `/pt` instead of `/pt-br/`; P-010: `pt` in the reserved names
- [x] `docs/product.md` and `docs/privacy.md`: the list of links; app subdomains now answer
- [x] P-026 with the owner's answer; P-005 and P-020 leave with the owner's ok; journal; handoff

## Review focus
Conditions the spec implies and that would hurt a visitor most; each has its test in the task named.
1. A redirect loop on `/pt` or `/` (Task 1, single redirect).
2. Eyes stuck closed when paused in the middle of a blink (Task 2: the Oki's eyes have no transform).
3. App names cut or overlapping on a small phone (Task 2, 320 px).
4. The page blank or broken with JavaScript off (Task 2).
5. A policy that blocks the page's own fonts or icons (Task 2, no violation; Task 3, icons answer 200).

## Final check (before opening the PR)
- [x] `sh scripts/run-scripts.sh lint format:check typecheck test`, `pnpm lint:dead`, `pnpm lint:dup`,
      `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`: output pasted
- [ ] AC-1 to AC-15 and AC-17 each have a test (done); AC-16 measured in production on 2026-12-21 (spec,
      "Changes after approval"); missing: `/pt`
- [x] Reviewers: front-ux, security, infra and quality
- [x] `specs/README.md`: status "done"
- [x] PR with the template, `Spec: specs/001-under-construction` and `Back-end: does not touch`
