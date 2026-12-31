# Plan 016: a short landing in Thai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax.

- **Goal:** one static page, `/th`, with the stable part of the landing in Thai and the demos in English, that costs `/` and `/pt` nothing.
- **Architecture:** `src/app/th/` is a second root layout, with its own fonts and texts. It imports the pieces of the landing from `src/app/[lang]/_components/`. `Locale` stays `en | pt`:
  what a demo or a picture needs gets `locale="en"`.
- **Tech stack:** what the project has (Next.js 16, Tailwind 4, `next/font`, Vitest, Playwright). No new package.
- **Spec:** `specs/016-thai-landing/spec.md` (approved on 2026-12-29); words in `texts.md`
- **Branch:** `feat/016-thai-landing`, from `main` with spec 015 in it (#43)
- **Trail:** F5.6 (free: landing page). No e-mail is collected, so nothing blocks it.

## Global constraints
- Read the guide in `node_modules/next/dist/docs/` before writing Next.js code (`app/api-reference/components/font.md`, `app/api-reference/file-conventions/layout.md`).
- No Thai in `LOCALES`, in `content/` or in a demo. No link to `/th` in the header of `/` and `/pt`.
- `/` and `/pt`: same look, no Thai font, 15 KB of our JavaScript, HTML up to 70 KB.
- Titles in Thai: line height 1.4. Widths to check: 195, 320, 390 and 1280 px.
- Thai words come from `texts.md`, copied and never retyped. Neutral: no ครับ or ค่ะ.
- Commits with no attribution line. Stage files by name. Never commit `.env.example` or the sandbox placeholders.
- The browser tests need `pnpm build` before them: one suite at a time, `--workers=3`.

## Decided while planning
1. **"Just one, or all of them together" is on the page**, between the apps and the principles, as on `/`. AC-1 does not name it in the order, but asks for every text of `texts.md`, and these are there. The script
   of the shared picture also copies its Okis.
2. **The header has no "Roadmap".** AC-4 names only the two languages, and the roadmap is not in Thai (the drawing of the fonts had it, copied from `/pt`).
3. **No rain, moving strip of words, ideas, news or "At your own pace":** none is in `texts.md`.
4. **"The demo is in English" stands beside both "Try" buttons of an app:** the one of the opening and the one of its section.
5. **The pieces stay in `[lang]/_components/`,** though two routes use them now. Moving some 40 files would clash with the Forum and Creators branches, for a page that is a test.
6. **The order of the fonts is Unbounded, Prompt, then the reserve fonts** (the same with Space Grotesk and Anuphan). Tried on 2026-12-30 in Chromium, Firefox and WebKit: only the Thai file of the partner is downloaded
   (6,692 and 18,952 bytes in the build, 25.6 KB together), also while the Latin one is late. The reserve font comes last because it is the Arial of the machine, which may have Thai letters.
7. **Four words are kept whole by hand: กลับ, ชีวิต, ครีเอเตอร์ and รู้สึก.** Thai has no spaces, and Chromium and WebKit break some words in the wrong place (seen on 2026-12-31; Firefox does not). `Intl.Segmenter("th")` makes the
   same mistake, so a test with it alone does not see the cut. Each of these words goes in a `nowrap` span, on `/th` only, and a test looks for them in the three browsers. An invisible joiner (U+2060) was tried: WebKit ignores it.
8. **The Discord address of this page is a constant of its own.** The spec wants an invite made only for it; until the owner creates it (P-112), it is the invite of the site.

## Review focus
What the spec implies, most likely to bite first. Each line has its test in the task named.
1. The browser inside Facebook on a small phone: the notice pushes the opening down. The title, the sentence and both buttons of the first app still show without scrolling at 390 x 664 (task 4).
2. The Thai fonts are blocked or late: the page reads, nothing scrolls sideways, and the jump stays under 0.1 (task 5).
3. `/th#try-lit` opened from a shared link, then closed: stays on `/th`, and does not leave the site (task 3).
4. A new key in `en.json`, or a sixth app, with no Thai: type check and unit test fail (task 1).
5. A screen reader on `/th`: names that only it hears are in Thai, and a demo is announced as English (task 3).

## Files
| File | What for |
|---|---|
| `src/app/th/texts.json`, `thai-texts.ts` | the words, and the type that asks for all of them |
| `src/app/th/fonts.ts`, `thai.css` | the four fonts, their order, the room between lines |
| `src/app/th/layout.tsx`, `page.tsx` | the page |
| `src/app/th/_components/thai-header.tsx`, `translation-notice.tsx` | the two pieces only it has |
| `src/app/[lang]/_components/header-frame.tsx` | new: the shell of the header, taken out of `site-header.tsx` |
| `src/lib/locales.ts`, `src/app/[lang]/page-metadata.ts`, `src/app/sitemap.ts` | address, `hreflang`, shared link |
| `next.config.ts`, `scripts/built-pages.mjs` | the security policy of the new address |
| `scripts/link-cover.mjs`, `public/link-cover-th.png` | the shared picture |
| `tests/read-texts.ts`, `tests/e2e/thai.spec.ts` | new helpers and tests |

---

## Tasks

### Task 1: the texts, and a build that stops without one (AC-9)
**Files:** create `src/app/th/texts.json`, `src/app/th/thai-texts.ts`, `src/app/th/thai-texts.test.ts`, `tests/read-texts.ts`; modify `src/app/[lang]/dictionaries.test.ts`, `_components/opening.tsx`, `_components/okis-together.tsx`

**Produces:**
```ts
// tests/read-texts.ts: moved from dictionaries.test.ts, which now imports it
export function readTexts(value: unknown, path?: string): [string, unknown][];

// src/app/th/thai-texts.ts
export const SHARED_KEYS = ["pageTitle", "pageDescription", "coverAlt", "mainSentence", "opening", "together",
  "demosNeedScript", "backToTop", "effects", "apps", "appStrip", "principles", "followAlong", "footer",
] as const satisfies (keyof Dictionary)[];
type ThaiTexts = Pick<Dictionary, (typeof SHARED_KEYS)[number]> & Readonly<{
  headerNavigation: string;
  notice: Readonly<{ label: string; text: string; link: string }>;
  demoNote: string;
  products: Record<AppId, Readonly<{ sentence: string; audience: string }>>;
}>;
export const THAI_TEXTS: ThaiTexts; // the JSON, with this type written on it: a missing key breaks `next build`
```
`opening.tsx` asks for `Pick<Dictionary, "mainSentence" | "opening" | "appStrip" | "apps" | "demosNeedScript">`, and `okis-together.tsx` for `Pick<Dictionary, "together" | "appStrip">`.

- [x] Write the failing tests:
```ts
const pathsOf = (value: unknown) => readTexts(value).map(([path]) => path);
const pick = (texts: object) => Object.fromEntries(SHARED_KEYS.map((key) => [key, texts[key as keyof typeof texts]]));

it("AC-9: has the same keys as the English texts it translates", () => {
  expect(pathsOf(pick(THAI_TEXTS))).toEqual(pathsOf(pick(englishTexts)));
});
it("AC-9: has the words of every app", () => {
  expect(Object.keys(THAI_TEXTS.products)).toEqual([...APP_IDS]);
});
it("AC-9: every text is there and has Thai letters", () => {
  // The names of the modes, of X and of the apps stand inside Thai sentences: every text has some Thai.
  for (const [path, text] of readTexts(THAI_TEXTS)) expect(text, path).toEqual(expect.stringMatching(/[\u0E01-\u0E5B]/));
});
it("AC-9: keeps the places of the names", () => {
  for (const [path, text] of readTexts(pick(englishTexts)))
    for (const place of String(text).match(/\{\w+\}/g) ?? [])
      expect(String(new Map(readTexts(THAI_TEXTS)).get(path)), path).toContain(place);
});
```
- [x] `pnpm test src/app/th` → fails: `./thai-texts` does not exist
- [x] Write `texts.json` from the tables of `texts.md` (the principles, cut in title and text, are in "Short texts")
- [x] `pnpm test src/app` and `pnpm typecheck` → pass; delete one key by hand and see `pnpm typecheck` fail, then put it back
- [x] Commit: `feat(site): the texts of the thai page, checked against the english ones`

### Task 2: the pieces of the landing accept a page in another language (AC-3, AC-4)
**Files:** create `_components/header-frame.tsx`; modify `_components/site-header.tsx`, `language-links.tsx`, `app-section.tsx`, `opening.tsx`, `showcase.tsx`, `follow-along.tsx`, `site-footer.tsx`, `social-links.tsx`, `links.ts`, `src/features/demos/demo-stage.tsx`; tests `app-section.test.tsx`, `site-footer.test.tsx`, `demo-stage.test.tsx`

**Produces:**
```tsx
HeaderFrame({ homePath, navigationLabel, children }: Readonly<{ homePath: string; navigationLabel: string; children: ReactNode }>)
export const HEADER_LINK: string;                      // the LINK class of today, in header-frame.tsx
LanguageLinks({ current, ... }: { current: Locale | null }) // null: every language of the site
AppSection({ ..., demoNote }: { demoNote?: string })   // Opening too; absent on / and /pt, where nothing is drawn
FollowAlong({ texts, discordUrl = DISCORD_URL })
SiteFooter({ texts, supportLinks, discordUrl = DISCORD_URL }) // SocialLinks gets it too
export function socialLinks(discordUrl: string): NamedLink[]; // links.ts, in place of SOCIAL_LINKS
```
The wrapper of the still picture in `showcase.tsx` and the `<dialog>` of `demo-stage.tsx` get `lang={LANGUAGE_TAGS[locale]}`, on every page. The note is a `<p>` right after the button, in `text-sm`.

- [x] Write the failing tests:
  - `app-section.test.tsx`: "spec 016, AC-3: says beside the button what the demo is in, only when asked" → with `demoNote="A note."` `getByText("A note.")` is there; without it, `queryByText` is null
  - `app-section.test.tsx`: "spec 016, AC-3: the still picture says its language" → `container.querySelector('a [aria-hidden="true"][lang="en"]')` is not null
  - `demo-stage.test.tsx`: "spec 016, AC-3: the demo says its language" → the dialog has `lang` `en`, and `pt-BR` with `locale="pt"`
  - `site-footer.test.tsx`: "spec 016: the Discord of the footer can be the one of the page" → link "Discord" has the given `href`; without the prop, `DISCORD_URL`
- [x] `pnpm test src/app src/features/demos` → the four fail for what is missing
- [x] Write the code; `site-header.tsx` keeps its props and looks, now over `HeaderFrame`
- [x] The same command → pass; `pnpm lint` and `pnpm typecheck` → clean
- [x] Commit: `refactor(site): the pieces of the landing accept a page in another language`

### Task 3: the page (AC-1 to AC-5, AC-10)
**Files:** create `src/app/th/{layout,page}.tsx`, `src/app/th/fonts.ts`, `src/app/th/thai.css`, `src/app/th/_components/{thai-header,translation-notice}.tsx`, `src/app/th/links.ts`, `tests/e2e/thai.spec.ts`; modify `locales.ts`, `page-metadata.ts`, `sitemap.ts`, `next.config.ts`, `scripts/built-pages.mjs`, `src/lib/next-config.test.ts`, `src/lib/build-site.test.ts`, `tests/e2e/{search,addresses,security-headers,outside-requests}.spec.ts`

**Consumes:** `THAI_TEXTS` (task 1), the props of task 2. **Produces:**
```ts
// locales.ts. A page of its own and not a language of the site (spec 016).
export const THAI_LANDING = { path: "/th", url: `${SITE_URL}/th`, languageTag: "th" } as const;
languageAlternates("home")     // { en, "pt-BR", th, "x-default" }, in this order
languageAlternates("roadmap")  // as today, with no th

// page-metadata.ts: pageMetadata stays, over this one
export function buildPageMetadata(
  address: Readonly<{ url: string; languages: Record<string, string>; cover: string; openGraphLocale: string; alternateLocale: string[] }>,
  texts: PageTexts,
): Metadata;

// th/links.ts
export const THAI_PAGE_DISCORD_URL = DISCORD_URL; // P-112: becomes the invite made only for this page

// th/fonts.ts: adjustFontFallback stays on for the four. Turned off for the Latin two, the build gives /th second copies
// of files that globals.css already brings (seen on 2026-12-31: 73 KB more)
unbounded     → variable "--font-unbounded-latin", subsets ["latin"]
spaceGrotesk  → variable "--font-space-grotesk-latin", subsets ["latin"]
prompt        → variable "--font-prompt", subsets ["thai"], weight "800"
anuphan       → variable "--font-anuphan", subsets ["thai"]
```
```css
/* thai.css: globals.css reads these two names, so every piece of the landing follows. The Latin names are written by hand:
   the variables of next/font would put the reserve font before the Thai partner. */
:root {
  --font-unbounded: "Unbounded", var(--font-prompt);
  --font-space-grotesk: "Space Grotesk", var(--font-anuphan);
}
```
- `layout.tsx`: `lang="th"`, the six CSS files in the order of `[lang]/layout.tsx`, then `thai.css`; the same `viewport`.
- `page.tsx`, in this order: `ThaiHeader`, `DrawingSheet`, `main` with one box for `TranslationNotice` and `Opening`, five `AppSection` (`locale="en"`), `OkisTogether`, `Principles`, `FollowAlong`; then `SiteFooter`, `FloatingEffects`,
  `BackToTop`, and `DemoStage` with `locale="en"` and the `demo` and `effects` texts of `getDictionary("en")`. The products are `getProducts("en")` with the sentence and the audience of `THAI_TEXTS.products`, so their state always comes from `products.json`.
- `TranslationNotice`: an `<aside>` named by `notice.label`, inside `<main>`, in one box with the opening and above it, `bg-secondary`, `text-sm`, one paragraph with the link to the Discord inside it. No button.
- `scripts/built-pages.mjs` gets `{ route: "/th", address: "/th", language: "th" }`; `next.config.ts` adds `THAI_LANDING.path` at the end of `PAGE_ADDRESSES`; the sitemap gets `/th` last.

- [x] Unit tests first: `/th` in the fixtures of `next-config.test.ts` (between `/pt/roadmap` and `/_next/static/:path*`) and `build-site.test.ts` (`<html lang="th">`; `sourceRoute` leaves `/th` as it is) → `pnpm test src/lib` fails
- [x] Write the browser tests:
  - `addresses.spec.ts`: `/th` in `PAGES` with `languageTag: "th"` and `mainSentence: "Okin เปลี่ยนชีวิตประจำวันให้เป็นเกมที่คุณควบคุมเอง"`; `/th/roadmap`, `/TH` and `/th-th` in the list of 404
  - `search.spec.ts`: `th` in the alternates of the landings and not of the roadmaps; `/th` at the end of the sitemap
  - `security-headers.spec.ts` (`/th`, 200) and `outside-requests.spec.ts` (`/th`; there the fonts loaded also have "Prompt" and "Anuphan")
  - `thai.spec.ts`, with the tag `@every-browser` on the third and the fourth:
```ts
test("AC-1: the parts come in the order of the spec", ...)
  // tops of banner, aside, #opening-title's section, #skills, #lit, #tracker, #forum, #creators, #principles-title, #follow-along-title, contentinfo: ascending
test("AC-1: no text of the page is in English", ...)
  // visible text, aria-label and .sr-only, outside [lang="en"], [lang="pt-BR"] and <noscript>; words /[A-Za-z]{2,}/g minus
  // Okin Oki KIN CLUB Club Skills LIT Tracker Forum Creators RPG XP AI Discord GitHub YouTube Instagram LinkedIn okinclub eaeniko → []
test("AC-3: a demo opens in English over /th and closing it comes back", ...)
  // click "ลองใช้ LIT" in the region LIT → dialog has lang "en" and the text "Quest of the week"; Close → pathname "/th", hash "", focus on the link
test("AC-3: /th#try-lit opens LIT, and closing it stays on /th", ...)
test("AC-3: each app says twice that its demo is in English", ...) // "เดโมเป็นภาษาอังกฤษ": 5 in the sections, 1 visible in the opening
test("AC-4: the header leads to the two languages", ...)  // banner links: ["English", "/"], ["Português", "/pt"], plus the logo to "/th"
test("AC-2: the notice stands above the opening and has no button", ...) // text, link to THAI_PAGE_DISCORD_URL, 0 buttons
test("AC-1, AC-7: title, description, canonical and shared link", ...)
  // og:locale th_TH, og:locale:alternate en_US and pt_BR, og:image /link-cover-th.png with coverAlt
test("AC-10: with reduced motion, and in Paused, nothing moves", ...) // document.getAnimations() is [] in both
test("without JavaScript the page is whole and says so in Thai", ...) // javaScriptEnabled: false; demosNeedScript is visible
```
- [x] Write the page; `pnpm test`, `pnpm typecheck` → pass
- [x] `pnpm build` → passes, and prints the policy of `/th` under 8,000 characters
- [x] `pnpm test:e2e --project=chromium --workers=3 thai addresses search security-headers outside-requests` → pass, except the picture of the shared link (task 6)
- [x] Commit: `feat(site): a short landing in thai at /th (specs/016-thai-landing)`

### Task 4: Thai letters fit (AC-8)
**Files:** modify `src/app/th/thai.css`, `_components/opening.tsx`, `tests/e2e/broken-words.ts`, `accessibility.spec.ts`, `thai.spec.ts`

- The title of the opening changes `leading-[1.1]` to `leading-[var(--opening-leading,1.1)]`: 1.1 on `/` and `/pt`, as today.
- `thai.css`: `main { --text-heading--line-height: 1.4; --opening-leading: 1.4; }`. On `main` and not on `:root`: an open demo is outside it and keeps the line of English.

- [x] Write the failing tests:
  - `broken-words.ts`: `readBrokenWords(place, language?: string)`. With a language, the words come from `Intl.Segmenter(language, { granularity: "word" })`, only the `isWordLike` ones; without it, `\S+` as today
  - `accessibility.spec.ts`: `/th` in `ADDRESSES` (axe, nine widths with no sideways scroll or cut text, 44 px) and in `TAB_STOPS`: `KINCLUB`, `English`, `Português`, `บอกใน Discord`, `หยุดสลับแอป`, `ลองใช้ Skills`, `#skills`, `Skills`,
    then `ลองใช้ {app}` and `เปิดเดโมของ {app}` for each app, `เรียกเหล่า Oki`, `ติดตาม @okinclub บน X`, `เข้าร่วม Discord`, `@eaeniko`, the six social links, `โค้ดเปิดให้ทุกคนดูได้`, `เอฟเฟกต์: อนิเมะ`, `#top`
  - `thai.spec.ts`: "AC-8: no word is cut at {195, 320, 390, 1280} px" → `readBrokenWords(page.locator("body"), "th")` is `[]`
  - `thai.spec.ts`: "AC-8: every title has room for the marks" → line height ÷ font size ≥ 1.39 in the title of the opening and each `main h2`
  - `thai.spec.ts`: "the first screen of a phone has the title and both buttons" → at 390 x 664, the visible title, `ลองใช้ Skills` and `ดูเพิ่มเติม` have `toBeInViewport({ ratio: 1 })`; the same at 375 x 640
  - `thai.spec.ts`: "the effects button covers no app of the opening" → at the top of the page, at 390 x 664, 390 x 844, 1280 x 800 and 1366 x 650, its box and the one of the `Skills` button do not meet
    (seen on 2026-12-31: 40 px on a phone and 32 px on a computer, because the notice pushes the opening down). The height of the opening gives way on `/th` only; `/` and `/pt` stay as they are
  - `thai.spec.ts`: "AC-8: the words the browsers get wrong stay whole" (`@every-browser`) → at 195, 320, 360, 375, 390, 412, 768 and 1280 px, each place where one of the four words is drawn has it on one line
- [x] Run → the line height test fails (1.1 and 1.2)
- [x] Write the CSS; `pnpm build`; `pnpm test:e2e --project=chromium --workers=3 thai accessibility opening` → pass
- [x] **Look:** pictures of the whole page and of each title at the four widths, in Chromium and WebKit. Check ั ้ ์ above and ุ ู below in: the dark label of the opening, the pale word behind it, the band of the Okis, the buttons.
  A mark that is cut there gets a `padding` or a line height in `thai.css`, never in the shared CSS
- [x] Commit: `feat(site): room for the thai letters in the titles`

### Task 5: what it weighs (AC-6)
**Files:** modify `tests/e2e/weight.spec.ts`, `tests/e2e/thai.spec.ts`

- [x] Write the tests:
  - `weight.spec.ts`: `/th` in the lists of the 15 KB and of the 70 KB
  - "AC-6: / and /pt download no Thai font" → the `.woff2` files each one asks for are the same two, and `document.fonts` has no loaded "Prompt" or "Anuphan"
  - "AC-6: /th downloads two Thai files more, 25.6 KB together" → `/th` minus `/` is 2 files, at most 35,000 bytes together; also with the Latin files held back for 1 s (`page.route`)
  - "nothing jumps on /th" → `readLayoutShift` < 0.1 from the top to the footer, at 390 x 664 and 1366 x 650, with the fonts on time and with every `.woff2` held back for 1 s
  - "without its fonts the page still fits" → every `.woff2` aborted, at 320 px: `scrollWidth` ≤ 320
- [x] `pnpm test:e2e --project=chromium --workers=3 weight thai` → what passes at once is seen failing once: with `subsets: ["thai", "latin"]` in `prompt`, the test of the two files must fail
- [x] If the jump goes over 0.1: the reserve font of the Latin ones at the end of each list in `thai.css` first, then `display: "optional"` in `anuphan`; write in the spec which one, and why
- [x] Note in the plan the size of the HTML of `/` before and after (`lang` on five pictures: a few bytes)
  - Before task 2: 325,823 bytes (44,279 with gzip). After task 2: 326,013 (44,312). After task 5: 326,310 (44,461): `lang` on the pictures, then the `hreflang` of `/th` and some class names
- [x] Commit: `test(e2e): the thai page weighs two small fonts, and the others nothing`

### Task 6: the picture of a shared link (AC-7)
**Files:** modify `scripts/link-cover.mjs`, `tests/e2e/search.spec.ts`; create `public/link-cover-th.png`

- [x] In `search.spec.ts`, the size (1200 x 630) and the weight (under 300,000 bytes) of `/link-cover-th.png` → fails, 404
- [x] `COVERS` gets `{ lang: "th", address: "/th", title: { top: "135px", fontSize: "56px", lineHeight: "80px" } }`, a start to adjust by looking: two lines, no mark cut, nothing over the cards
- [x] Run the script with the built site open; look at the picture. The `en` and `pt` ones must come out the same: if not, `git restore` them
- [x] The test passes. Commit: `feat(site): the picture of a shared link in thai`

### Task 7: the documents and the reviews
- [ ] `docs/adr/0007-four-fonts-on-the-thai-page.md` (the exception of the owner, 2026-12-29), and the exception beside the rule in `docs/architecture.md`, "Performance"; its line about languages and the folder tree get `src/app/th/`
- [ ] `ASSETS.md`: Prompt and Anuphan, with the OFL read at the source (`google/fonts`, `ofl/prompt` and `ofl/anuphan`); "both" becomes "all"
- [ ] `DESIGN.md`, "Typography": the partner of each font, line height 1.4, only on `/th`
- [ ] `docs/system/site.md`: the address, the picture, the notice, `THAI_LANDING`, where the words are, that a new key of `SHARED_KEYS` needs Thai; `docs/system/products.md`: `lang` on a demo
- [ ] `specs/README.md` (done), `docs/pending.md` (P-112 and what is left), journal, handoff
- [ ] Reviewers, one at a time: `quality-reviewer`, `front-ux-reviewer`. No security reviewer: no trigger (spec, "Security")

## Final check (before the pull request)
- [ ] `sh scripts/run-scripts.sh lint format:check typecheck test` · `node scripts/check-constitution.mjs` · `pnpm lint:dup` · knip on a copy of the committed files
- [ ] `pnpm build` · `pnpm test:e2e --workers=3` whole, in the three browsers, output shown
- [ ] Each AC has its test: AC-1 to AC-5 and AC-10 (task 3), AC-6 (task 5), AC-7 (tasks 3 and 6), AC-8 (task 4), AC-9 (task 1)
- [ ] Pull request with `Spec: specs/016-thai-landing` and `Back-end: does not touch`, saying what changes on okin.club: `/th` starts to exist, and `/` and `/pt` name it in `hreflang`. The owner opens the preview, on a phone too

## After the merge, before the post in the groups (owner)
The privacy notice with a version in Thai (P-051), the invite only for this page (P-112), and, if somebody can, a Thai speaker over the four sentences of `texts.md`.
