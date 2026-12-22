# Plan 002: Landing with apps you can try

> **For agentic workers:** one task at a time, with the `implementer` agent; the session reviews each result in the
> browser before the next one. Steps use checkboxes.

- **Spec:** `specs/002-landing/spec.md` (approved on 2026-12-21) and `texts.md` (every text of the page)
- **Branch:** `feat/002-landing`, local commits only: the owner pushes
- **Goal:** replace the "Under construction" page with a landing where each app can be tried for a moment.
- **Architecture:** a static page of Server Components. "Try" is a link to `#try-<app>`; one small client component
  watches the address and opens a native `<dialog>`, which downloads that demo. Reactions are drawn on one canvas inside
  the dialog. Content comes from JSON files checked with Zod in the build. The build runs twice to list the hashes of
  the site's own inline scripts.
- **Stack:** Next.js 16.5.2, React 19.3.1, Tailwind 4.3.5, Zod 4.6.7 (build only), Vitest 5, Playwright 1.66.0.

## Global constraints
- Read `AGENTS.md`, `docs/architecture.md` and `DESIGN.md` first. Files up to 300 lines, functions up to 60 (100 in
  `.tsx`), complexity 12, 4 parameters, no one-letter names, no magic numbers in `src/**/*.ts`, no barrel, kebab-case.
- `"use client"` only in the smallest piece. A feature never imports another feature. No package besides `zod`.
- The policy blocks every `style` attribute in the HTML of the server. Server components use classes and SVG
  attributes; `style` is allowed only in components that exist only after a click (the demos).
- No cookie, no browser storage, no request to another origin, no `dangerouslySetInnerHTML`.
- Test names cite the criterion ("AC-7: ..."). Test first, seen failing for the right reason.
- Comments only for the why. Code, comments and test names in English.
- Never stage with `git add -A` or `git add .`: name the files. The sandbox leaves empty placeholders at the root.
- To run the browser tests in the sandbox:
  `PLAYWRIGHT_BROWSERS_PATH=$PWD/node_modules/.cache/ms-playwright pnpm test:e2e` after `pnpm build`.

## Review focus (inputs the criteria do not name, each with its test)
1. A task made of an emoji or of `<b>oi</b>` shows as typed and gives no HTML (Task 8).
2. Two demos in a row: `#try-lit` typed over an open `#try-skills` swaps the demo instead of stacking two (Task 5).
3. Closing while the demo is still downloading leaves no demo open when the download ends (Task 5).
4. The window changes size during a reaction: the drawing layer follows it and nothing stays painted (Task 6).
5. A search of accents, capitals and double spaces ("  DÚNA ") finds the same as "duna" (Task 9).

## File map
| Folder | Holds |
|---|---|
| `content/` | `products.json`, `roadmap.json`, `news.json`, `ideas.json` |
| `scripts/build-site.mjs`, `scripts/inline-script-hashes.mjs` | the build in two passes |
| `src/lib/app-ids.ts` | the five app names, in the order of the page |
| `src/lib/localized-text.ts` | the Zod shape of a text in both languages |
| `src/lib/effects/` | pure: modes, placement and timing of a reaction, drawing |
| `src/components/ui/` | `oki.tsx`, `character-shapes.tsx` (moved), `effects-control.tsx`, `reaction-layer.tsx` |
| `src/features/products,roadmap,news/` | `schemas.ts`, `server/`, `components/` |
| `src/features/demos/` | `demo-stage.tsx`, `demo-registry.ts`, and a folder per app |
| `src/app/[lang]/_components/` | the parts of the page only this route uses |

## Tasks

### Task 1: the site's own scripts, by hash (AC-23, AC-24, AC-25)
**Files:** `scripts/inline-script-hashes.mjs` + `src/lib/inline-script-hashes.test.ts`; `scripts/build-site.mjs`;
`src/lib/security-headers.ts` and its test; `next.config.ts`; `package.json`; `.gitignore`;
`tests/e2e/security-headers.spec.ts`; `research.md`.

**Produces:** `inlineScriptHashes(htmlPages: string[]): string[]` (sorted, unique, `'sha256-...'` with the quotes);
`securityHeaders({ isDevelopment, scriptHashes }: { isDevelopment: boolean; scriptHashes: string[] })`;
`.site-build.json` (git-ignored) = `{ "buildId": string, "scriptHashes": string[] }`.

- [x] Unit test: two pages that share one inline script give each hash once; a script with `src` is ignored; the hash of
  `alert(1)` is `'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='`.
- [x] Unit test: production has no `'unsafe-inline'` or `'unsafe-eval'` and lists the hashes after `'self'`; with no hash,
  `script-src 'self'`; development keeps both and lists none; `Cross-Origin-Opener-Policy: same-origin` in both.
- [x] `build-site.mjs`: a random `buildId`, the same in both passes; pass 1; hashes of every `.next/server/app/**/*.html`;
  write the file; pass 2; collect again; exit 1 with the list of differences if they are not equal. `next.config.ts` reads
  the file when it exists (`generateBuildId`, `scriptHashes`). `"build": "node scripts/build-site.mjs"`.
- [x] Browser test: `/`, `/pt`, `/xx` and `/PT` load with no violation, and an inline script added to the page does not run.
- [x] If the hashes differ between the passes: stop, this goes back to the owner. Write the result in `research.md`.
- [x] Commit `feat(site): allow only the site's own inline scripts`

### Task 2: content files checked in the build (AC-3, AC-4)
**Files:** `content/*.json`; `src/lib/app-ids.ts`; `src/lib/localized-text.ts`; `schemas.ts`, `schemas.test.ts` and
`server/*.ts` in `src/features/{products,roadmap,news}/`; `package.json`, `pnpm-lock.yaml`.

**Produces:**
```ts
export const APP_IDS = ["skills", "lit", "tracker", "forum", "creators"] as const; // src/lib/app-ids.ts
export type AppId = (typeof APP_IDS)[number];
// src/features/products/server/products.ts
getProducts(locale: Locale): Product[];  // { id, name, sentence, audience, state: "available" | "in-development" | "planned", href? }
// src/features/roadmap/server/roadmap.ts
getRoadmap(locale: Locale): { state: "doing" | "planned" | "done"; items: { app: AppId | "okin"; title: string }[] }[];
// src/features/news/server/news.ts
getLatestNews(locale: Locale): { date: string; title: string }[]; // newest first, at most 3
```
- [x] `pnpm add --save-exact zod@4.6.7`
- [x] Tests, for each schema: the real file passes; a missing `pt`, an unknown state, an unknown app and an extra field
  (`"date": "2027-01-10"` in the roadmap) each fail, and the message has the entry's position. Products: exactly the five
  ids, in the order of `APP_IDS`; `href` is refused unless the state is `available`. News: four entries give the three
  newest; a date like `2026-02-30` fails.
- [x] `z.strictObject` everywhere; the parse runs when the module loads, so a wrong file breaks the build. `server-only` at
  the top of each `server/` file (Vitest: alias it to an empty module if the import fails).
- [x] Commit `feat(products): read products, roadmap and news from checked files`

### Task 3: look, Okis and the three modes (AC-14, AC-17, AC-19)
**Files:** `src/app/globals.css`, `src/app/motion.css`; `src/components/ui/{oki,character-shapes,effects-control}.tsx`;
`src/lib/effects/effects-mode.ts` + test; `DESIGN.md`; `tests/e2e/effects.spec.ts` (takes the place of `motion.spec.ts`).

**Produces:**
```ts
export const EFFECTS_MODES = ["anime", "simple", "paused"] as const;
export type EffectsMode = (typeof EFFECTS_MODES)[number];
initialEffectsMode(signals: { prefersReducedMotion: boolean; savesData: boolean; connection?: string }): EffectsMode;
useEffectsMode(): [EffectsMode, (mode: EffectsMode) => void]; // the header's radios are the source of truth
<EffectsControl texts={...} />; <Oki costume={AppId | "base"} className />
```
- [x] Tokens: `--color-product` read from `data-app` (`skills` #FF9A3D, `lit` #3D8BFF, `tracker` #1FC28A, `forum` #7C5CFF,
  `creators` #FF4FA3), `--color-on-product` #0A0910, `--color-card` #14121F, `--color-border` #2B2740,
  `--color-brand-outline` #6A6494. `DESIGN.md` gets the five changes of the spec in the same commit.
- [x] Unit test of `initialEffectsMode`: reduced motion → paused, even with data saving; data saving, `2g` or `slow-2g` →
  simple; nothing → anime.
- [x] Browser tests: with reduced motion it opens in Paused and `document.getAnimations()` is empty, and choosing Anime
  brings the motion back; with JavaScript off, Paused still stops the Okis; Simple keeps only `blink`; a reload forgets
  the choice; each of the five Okis has its own rhythm (five different durations).
- [x] The radios have `autocomplete="off"`; the CSS reads them with `:root:has()`; before the script runs, the media query
  holds the motion.
- [x] Commit `feat(site): add the Okis in costume and the effects modes`

### Task 4: the page (AC-1, AC-2, AC-4, AC-5, AC-6, AC-19, AC-21)
**Files:** `src/app/[lang]/page.tsx`, `dictionaries/{en,pt}.json`, `links.ts`; `_components/`: `site-header`, `opening`,
`app-section`, `ideas`, `principles`, `waitlist`, `site-footer`; `src/features/roadmap/components/roadmap-list.tsx`;
`src/features/news/components/news-list.tsx`; `src/features/demos/<app>/<app>-showcase.tsx`; e2e `content`,
`accessibility`. Deleted: `app-crew.tsx`, `pause-motion.tsx`.

**Produces:** links `<a href="#try-<app>">`; section ids `skills`, `lit`, `tracker`, `forum`, `creators`;
`SUPPORT_LINKS: NamedLink[]` (empty until the owner gives the Ko-fi address).
- [ ] Browser tests in both languages: the nine parts in order (by their headings); the five apps in order with sentence,
  audience, state and two links to the demo; no link to `*.okin.club`; the waitlist button disabled; no text field; the six
  social links; no "Ko-fi"; dates of the news by `Intl` in each language; no sideways scroll at 320 px and at 195 px.
- [ ] Component test: the footer shows a support link when it gets one.
- [ ] A showcase is `aria-hidden` art inside one link named "Open the {app} demo". The header sticks to the top on wide
  screens; below 47.5rem only the effects control does, in one line, and it never covers a focused element
  (`scroll-padding-top`).
- [ ] Commit `feat(site): replace the under construction page with the landing`

### Task 5: a demo over the whole screen (AC-7, AC-8, AC-9, AC-13)
**Files:** `src/features/demos/{demo-stage.tsx,demo-address.ts,demo-registry.ts}` + tests; `tests/e2e/demos.spec.ts`.

**Produces:**
```ts
demoFromHash(hash: string): AppId | null;              // "#try-lit" → "lit"; "#try-x", "#lit", "" → null
type DemoProps = Readonly<{ locale: Locale }>;
DEMO_LOADERS: Record<AppId, () => Promise<{ default: ComponentType<DemoProps> }>>;
```
- [ ] Browser tests: click, Enter and tap open it and the focus goes in; Esc, the button and Back close it and the focus
  returns to the link used; `/#try-lit` opens it, closing cleans the address; `/#try-x` opens nothing; no demo file is
  requested before opening; a blocked download shows the message, and "Try again" works once it is allowed; closing during
  the download; swapping the address with a demo open; `document.cookie`, `localStorage` and `sessionStorage` stay empty.
- [ ] Opened by a click: close = `history.back()`. Opened by the address: close = `history.replaceState` without the hash.
  The focus is given back by code (Safari).
- [ ] The dialog has the app's name as its label, its Oki, "Demo: nothing is saved", the effects control and "Close".
  Until Tasks 7 to 11, each loader is a placeholder component with the app's name.
- [ ] Commit `feat(demos): open a demo over the whole screen from its address`

### Task 6: reactions (AC-15 to AC-18)
**Files:** `src/lib/effects/{reaction-layout,reaction-rate,draw-shapes,draw-label}.ts` + tests;
`src/components/ui/reaction-layer.tsx` + test.

**Produces:**
```ts
type ReactionKind = "complete" | "unlock" | "save" | "next" | "undo";
type Reaction = { kind: ReactionKind; gain?: string; message: string }; // message: what the screen reader hears
useReaction(): (target: Element, reaction: Reaction) => void;  // from <ReactionLayer locale>, inside the dialog
placeReaction(input: { button: Rect; screen: Size; word: Size; gain: Size | null }): { word: Rect; gain: Rect | null; wordScale: number };
```
- [ ] Unit test of `placeReaction` over a grid: screens 320×568, 390×844 and 1280×860; buttons 44 to 480 px wide in nine
  positions; word and gain never touch the button nor each other, and both stay inside the screen.
- [ ] Unit test of the rate: the fourth reaction inside one second gives only the gain; every life is at most 1500 ms.
- [ ] Component tests: the live region says the message in the three modes; in Simple and Paused the gain is an element, and
  no canvas is painted; the words follow the language (`texts.md`, "Sound words").
- [ ] Shapes, from the prototype's anime style and written again: burst (complete), bigger burst (unlock), sparkles (save),
  speed lines (next), puff (undo). Each is drawn whole and then the button's own rounded rectangle is erased. 12 drawings
  per second. Each shape fades once. The layer follows the window's size.
- [ ] Commit `feat(site): draw the reactions of the demos`

### Tasks 7 to 11: the five demos (AC-9, AC-10, AC-11, AC-12, AC-15)
Each one: `src/features/demos/<app>/` with `<app>-state.ts` (a pure reducer) + test, `<app>-texts.ts`
(`Record<Locale, ...>`), `<app>-demo.tsx` (default export) + test. What is on the screen is the spec's table, "The one loop
of each demo", and nothing else. One commit each: `feat(demos): add the <app> demo`.

- [ ] **7 Skills.** Six courses from Platforms A, B and C: 63%, 95%, 38%, 20%, 0% and 100%. `continueLesson(state, courseId)`:
  one lesson more, never above the total. Test: the course at 95% (19 of 20 lessons) reaches 100% in one step and unlocks
  "Two on the shelf". Reactions: `complete`; `unlock` when an achievement opens.
- [ ] **8 LIT.** `guessAttribute(text: string): Attribute` with the table of `texts.md`; test the pairs of AC-11 and accents.
  `addTask`, `changeAttribute`, `toggleTask`. Tests: toggling twice gives back XP, level and attribute; an empty text adds
  nothing; 60 characters at most; `<b>oi</b>` and an emoji show as typed. Each task gives 20 XP; a level takes 100.
- [ ] **9 Tracker.** `searchTitles(catalog, query)`: ignores accents, capitals and extra spaces; "duna"/"dune" gives a book and
  a film, "witcher" a book, a game and a series. Saving toggles. No result: "Suggest a title" shows a thank-you. The
  example types itself (AC-12). Titles only: colored blocks as covers, with no real art.
- [ ] **10 Forum.** One topic, three replies. `vote(state, replyId, "up" | "down")`: the same vote again takes it back; the
  opposite one swaps it (test 14 → 15 → 14, and 15 → 13). `toggleHelpful`. Reactions: `complete` up, `undo` down, `save`
  helpful.
- [ ] **11 Creators.** Three videos in idea, recording and editing. `advance(state, videoId)`: publishing gives 50 XP; a
  published one does not move. Reactions: `next`; `unlock` when it is published.

### Task 12: the Okis answer (spec, "What the page shows")
**Files:** `src/app/[lang]/_components/oki-crew.tsx` + e2e in `effects.spec.ts`.
- [ ] "Call the Okis": each jumps once, 120 ms apart; only in Anime; a second click during the jump does nothing.
- [ ] The eyes follow a mouse (never a finger), only in Anime, at most once per frame.
- [ ] Commit `feat(site): let the Okis answer to the visitor`

### Task 13: search and the shared picture (AC-22)
**Files:** `public/link-cover-{en,pt}.png`, `page-metadata.ts`, `tests/e2e/search.spec.ts`; deleted `public/link-preview.png`.
- [ ] Test: `og:image` 1200×630 in each language, `twitter:card` `summary_large_image`, the file answers 200.
- [ ] The picture is a screenshot of a page made with the site's fonts and Okis: the main sentence and the five Okis.
- [ ] Commit `feat(site): add a cover for shared links in each language`

### Task 14: browsers, accessibility and weight (AC-20, AC-21, AC-26, AC-27, AC-28)
**Files:** `playwright.config.ts`, `.github/workflows/ci.yml`, `tests/e2e/{accessibility,weight}.spec.ts`.
- [ ] axe on both pages, closed and with each demo open; every demo done with the keyboard alone; no sideways scroll with a
  demo open at 320 px.
- [ ] Weight: our own JavaScript in the first load up to 15 KB more than the framework's, and up to 60 KB per demo, gzip.
- [ ] Projects `firefox` and `webkit` run only the tests tagged `@every-browser` (AC-7, AC-14, AC-17). CI installs the three.
- [ ] Commit `test(site): check the landing in three browsers`

### Task 15: documents
- [ ] `docs/system/`: `site.md`, `products.md`, `roadmap.md`, `news.md`, `effects.md`, `hosting.md`, `threats.md`;
  `docs/product.md` (five apps, product pages at `okin.club/<product>`); `docs/privacy.md`; `docs/architecture.md` (glossary
  and folder tree); `docs/learning.md`; `docs/journal/2026-12.md`; `docs/pending.md`; `docs/handoff.md`.
- [ ] Commit `docs: describe the landing`

## Final check (before opening the PR)
- [ ] `pnpm lint` · `pnpm format:check` · `pnpm lint:dead` · `pnpm lint:dup` · `pnpm typecheck` · `pnpm test` · `pnpm build` ·
  `pnpm test:e2e` · `node scripts/check-constitution.mjs`
- [ ] Every acceptance criterion has a test, or a line in the PR saying who checks it by hand (AC-26, the iPhone of AC-28)
- [ ] Reviewers, one at a time: quality, front-ux, security, infra, privacy
- [ ] `specs/README.md`: "done" only when it is live. The owner goes through P-049 on the preview
