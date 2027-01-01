# Site (addresses, languages, look, headers)
Last updated: 2026-12-31 · Specs that changed this area: specs/001-under-construction, specs/002-landing,
specs/003-landing-fidelity, specs/004-lit-demo, specs/009-landing-flow, specs/010-landing-opening,
specs/011-landing-refinement, specs/013-policy-per-page, specs/016-thai-landing

## What it does
okin.club shows two pages, the landing and the roadmap, in English and in Portuguese. The landing has what Okin is, five apps that can be tried for a
moment, the five Okis together, the principles, "At your own pace", ideas, roadmap, news, where to follow Okin, and the social links. All pages are
prerendered at build time. A third page, `/th`, is a short landing in Thai ("The Thai page", below). The site collects nothing: no form that sends, cookie, storage, analytics or environment
variable. The other files of this area: `products.md`, `roadmap.md`, `news.md`, `effects.md`.

## Addresses
| Address | Answer |
|---|---|
| `/` | English page, 200 (internally `/en`, by a rewrite) |
| `/pt` | Portuguese page, 200 |
| `/#try-<app>`, `/pt#try-<app>` | the page with that app's demo open; an unknown name opens only the page |
| `/th` | the short landing in Thai, 200; `/th#try-<app>` opens a demo, in English |
| `/roadmap`, `/pt/roadmap` | the roadmap, 200 |
| `/en`, `/en/roadmap` | 308 to `/` and `/roadmap` |
| `/pt-br`, in any letter case | 308 to `/pt` |
| `/sitemap.xml`, `/robots.txt` | generated at build time |
| `/ads.txt` | the file in `public/` (P-006) |
| `/link-cover-en.png`, `/link-cover-pt.png`, `/link-cover-th.png` | the picture of a shared link, one per language |
| `/drawings/<app>-0.svg`, `/drawings/<app>-1.svg` | the two drawings of an app, for the largest reaction of its demo |
| anything else, `/PT`, `/TH` and `/th/roadmap` included | 404 in both languages (`src/app/not-found.tsx`) |

## Rules
- The language comes only from the address. The browser's language, cookies and earlier visits never change it.
- `src/lib/locales.ts` is the one place with the site address, the pages (`SITE_PAGES`), the languages, their paths and
  their tags. A
  new language is a line in each of its lists (`languageAlternates` too: nothing warns if it is forgotten,
  and the page ships without its `hreflang`), a dictionary, its line in `dictionaries.ts`, `page-metadata.ts` and
  `not-found.tsx`, its texts in `content/` and in each demo's `<app>-texts.ts`, a cover, and a redirect if it has a
  common variant.
- Thai is not one of the languages: `THAI_LANDING`, in the same file, has its address and its tag ("The Thai page", below).
- Redirects in `next.config.ts` ignore letter case: a rule for `/PT` would redirect `/pt` to itself.
- The page's texts live in `src/app/[lang]/dictionaries/` (the 404's in `src/app/not-found.tsx`), the social addresses
  in `src/app/[lang]/links.ts`. `SUPPORT_LINKS`, in the same file, is empty: the footer shows Ko-fi when it gets the
  address (P-047).
- **The opening** (`opening.tsx`, `opening.css`): one app at a time. Five radio buttons are the one source of which; the CSS reads them, so
  choosing works without JavaScript. The line around the chosen button is a CSS animation of 7 seconds, and `opening-turns.tsx` presses the
  next button when it ends: no other clock. It only starts with the script there to hear the end. It waits with the mouse over the text or the
  links, with the focus in the opening, under an open demo, and with less than 35% of the opening on the screen. Whoever chooses an app keeps
  it: the turns stop (`data-held`). The first Tab after the header reaches a button that stops them too, for who reads with a screen reader. The `h1` is the whole sentence, for a screen reader; the one with the part that changes is a drawing.
  - All the apps are in the page, one over the other, as tall as the tallest: nothing below moves. A browser without `:has()` shows Skills.
  - The pale word comes in from opacity 0 on purpose: without it, each new word counts as the largest thing of the page, and the LCP
    goes from about 1 to 6 seconds on a slow phone.
  - It also waits for the fonts (`data-letters-ready`): when they come late, its width changes and the page jumps (CLS 0.54 instead of 0.005).
- **The Okis together** (`okis-together.tsx`, `together.css`), after the apps: the Okis, one band of words and "Call the Okis".
- **The rain** (`rain.tsx`), at the end. The five Okis (`rain-row.tsx`) stand on the footer in the HTML, and the rain moves these same five.
  - In Anime, 600 px before its place, `rain-scene.tsx` comes by `import()` with what falls: the ten drawings and three dots per app.
    `falling-bodies.ts` is the movement, in plain numbers with unit tests, and `rain-motion.ts` ties it to the page.
  - It starts by itself once, when the floor is on the screen and the page has been still for 250 ms (`floor-watch.ts`). The floor and not the
    whole place, which can be taller than the screen.
  - "Make it rain again" does not wait for any of it, and works before the first rain too.
  - The mouse pushes, takes and throws; a finger only makes them hop, so the page still scrolls. Out of the screen it stops.
  - In Simple and in Paused the Okis just stand, and the button is not there. A change of mode puts them back in their places at once; back in
    Anime, the rain waits for the floor again.
  - If the file does not arrive, the Okis stand and the button tries again. Without JavaScript they stand, with no button.
- **"At your own pace"** (right after the principles) has two radio buttons, Relaxed and Challenge, read by the CSS: no
  JavaScript. The picture beside them shows the same bad day in both: an umbrella and life at 100, or a bolt and life at 80. The two
  texts share one place, so the page never moves on a choice; the hidden one is hidden from a screen reader too, and so is the picture.
  A browser without `:has()` shows both texts and the picture of Relaxed. Its link opens the LIT demo, which has the two modes in the profile, under Mode, with the same
  words (`own-pace.test.tsx` fails when the two differ).
- **"Ask for this one on X"**, under each idea, is a plain link to X with the post already written (`x-post-link.ts`): the name of the idea,
  `@okinclub` and `@eaeniko`. Nothing is sent or counted by the site; a vote with a count is P-071.
- **"Follow along"** has the X of Okin and the Discord. There is no button that does nothing: the waitlist comes back with its form.
- **The footer** has the author (`AUTHOR_ON_X`), the social links and the copyright. The year is the one of the visitor's clock
  (`current-year.tsx`), and the one of the last build without JavaScript. It says what ADR 0001 decided: name, logo, texts and drawings
  are reserved, the code is open.
- **The two corners:** the effects button on the left and the link back to the top on the right. The link
  waits below the first screen and sticks to the corner (`position: sticky`), so nothing has to hide it. `#top` is an element before the header:
  the focus goes there too.
- **The ten drawings,** two per app, have one source: `drawings/<app>-drawings.tsx`. `drawing-sheet.tsx` writes each one once in the page, as a
  `<symbol>`, and `app-drawing.tsx` shows it with a `<use>`, in the colors of where it is: the opening, the sides, the windows and the rain.
  - A canvas cannot read them from the page, so they are files too, in `public/drawings/`. `drawings.test.tsx` makes the files from the
    source and compares them: after a change in a drawing or in a color, `pnpm test -u` writes them again. Never edit one by hand.
- **The sides** (`side-objects.tsx`): the two drawings of an app, from 90rem up. The section around them has to be `relative`.
- **The things on the window** (`window-objects.tsx`): below 90rem the same two stand on the top edge of the showcase, inside its link, which has
  to be `relative`; the second one from 24rem up. `app-section.tsx` keeps their room beside the "Try" button, or on a line of its own where
  it does not fit; from 64rem the room is a margin of the showcase. They fall into place with the scroll (`scroll-motion.css`).
- The flags of the languages are drawings (`flag.tsx`), because Windows shows an emoji flag as two letters.
- A new main sentence, Oki or color needs new covers: `node scripts/link-cover.mjs`, with the built site open, draws them from the site itself.
- **No code runs on a visit.** Inside `src/app/[lang]/` a Next.js image file (`opengraph-image.png`) would
  answer under any first segment and run on each request: images go in `public/` or in `src/app/`.

## The language selector
`language-selector.tsx` (spec 017), in the header of every page, lists English, Português and ไทย.
- `languageChoices(page)`, in `src/lib/locales.ts`, gives the three and where each one leads: to the same page in that language. Thai has only its landing, so on a roadmap it leads to `/th`
  and says so, in Thai.
- The list is the browser's own `popover`: it opens, and closes with Esc or a click outside, with no JavaScript. Our script only closes it when the focus leaves, so it never covers what has the focus.
- The list is placed from the window, under the header (`LIST_PLACE`): a header of another height needs another number there.
- A browser without `popover` (Safari before 17) shows the three links in a second line (`globals.css`).

## The Thai page
`/th` (`src/app/th/`, spec 016) has the parts of the landing that change little: the opening, the five apps, the Okis together, the principles, "Follow along" and
the footer. It has no rain, "At your own pace", ideas, news or roadmap.
- **It is a page, not a language of the site.** `THAI_LANDING` stays out of `LOCALES`, so no demo, roadmap or news has to exist in Thai. For that reason it has
  a line of its own in `languageAlternates`, `sitemap.ts`, `next.config.ts` and `scripts/built-pages.mjs`. `/`, `/pt` and `/th` name one another in
  `hreflang`; the roadmaps do not name it. The header of every page leads to it ("The language selector", below).
- **The pieces are the ones of the landing** (`src/app/[lang]/_components/`), with Thai texts. The demos and their pictures are in English and say so (`products.md`).
- **The notice** (`translation-notice.tsx`) says that the page was translated with AI and where to report a strange word. It has no button to close, on purpose.
  - It shares one box with the opening, `.first-screen`, inside `<main>`. The box is as tall as the opening alone is on `/`: a notice of more lines makes the Oki smaller, and does
    not push the apps under the effects button. On a phone the Oki stops at 3rem: at 320 x 640, the smallest size tested, the button
    covers no app.
  - Its link stays on one line below 356 px. Above that it is free to break: kept whole, it makes the page jump when the fonts come late (spec 016, "Decisions").
- **Its three Discord links** use `THAI_PAGE_DISCORD_URL` (`src/app/th/links.ts`), today the invite of the site (P-112).
- **The words** are in `src/app/th/texts.json`. `SHARED_KEYS` (`thai-texts.ts`) lists the parts of `en.json` that the page translates; the rest exist only there.
  - Two checks together prove that none is missing. The type stops the build on a missing key. The unit test (`thai-texts.test.ts`) compares every path with `en.json`: a list, such
    as `principles.items`, can have one item less and still fit the type.
  - A new text inside a shared part of `en.json` needs its Thai in the same change. So does a new part added to `SHARED_KEYS`: until it is in `texts.json`, the type check
    and the build fail. A part that is not in `SHARED_KEYS` needs no Thai.
  - These checks compare keys, not meaning: a sentence changed in `en.json` or in `content/products.json` leaves the old Thai behind, with every test green.
  - A browser test looks for every text of `texts.json` on the page: one that is not shown yet goes in its list of exceptions, with the reason (`NOT_ON_THE_PAGE`).
- **Four words are kept whole by hand:** กลับ, ชีวิต, ครีเอเตอร์ and รู้สึก (`KEPT_WORDS`, in `keep-words.tsx`). Thai has no space between words, and Chromium and WebKit
  cut these in the middle. `keepWords` puts each one in a `nowrap` span, through the `renderText` of the pieces.
  - `Intl.Segmenter` makes the same mistake as the browser, so the test of the cut words does not see a new one. A new or changed Thai text needs the comparison with the word list of
    Firefox again (P-114).
- **The fonts** (`fonts.ts`, `thai.css`): each font of the site has a Thai partner, only here (ADR 0007). The CSS of the page comes before the fonts in `layout.tsx`: the other
  way around, `/` downloads the Thai files too.
- **The titles** have a line height of 1.4, for the marks above and below the letters. It is set on `<main>`, so an open demo, which is outside it, keeps the one of English.

## Response headers and the build in two passes
- `src/lib/security-headers.ts` goes out on every address: Content Security Policy, `Cross-Origin-Opener-Policy`,
  `nosniff`, referrer and permissions policies. `Strict-Transport-Security` comes from Vercel.
- The policy blocks every other origin, every `style` attribute in the HTML, and **every inline script that is not on the
  list**. Next.js writes inline scripts in static pages, so `scripts/build-site.mjs` builds twice with the same build ID:
  the first pass gives the hashes (`.site-build.json`, out of git), the second sends them in the policy, and the build
  fails if the two differ, if the policy that ships is not exactly those hashes, or if a page has an inline script that is
  not one of Next.js's known shapes (`scripts/`). `next build` alone skips this: always `pnpm build`.
- **The build also stops** on a page rendered on each visit (it writes no file, so its scripts would be blocked in silence) and on a header rule that
  `build-site.mjs` does not check, whatever it sends: a new rule gets its own check there first, and only then a place in `CHECKED_SOURCES`.
- **Each address has a list of its own** (spec 013): a page allows its scripts and those of the error pages, and any other address only those of the
  error pages. They are on every list because an error can answer anywhere, and because Next.js ignores letter case when it picks the headers: `/PT` is a
  404 with the headers of `/pt`. The files under `/_next/static/` get a policy without hashes.
- A new page of `SITE_PAGES` needs its address in two places: `src/lib/locales.ts` and `scripts/built-pages.mjs`. The build stops if one of them misses it, and the
  browser tests of the headers read the second. A page that stands alone, as `/th`, needs more: "The Thai page", above.
- The policy of an address has a size limit in the build (8,000 characters), because it grows with the text of the page, and the build prints the size of
  each: 3,679 for the landing in each language, 3,193 for `/th`, 1,465 for the roadmap and 763 for any other address on 2026-12-31.
- After a new address, a `.site-build.json` from an older build has no list for it, and `pnpm typecheck` stops (`Invalid input`, with the address in `path`). `pnpm build`
  writes the file again.
- What a server component draws goes twice in the HTML: the drawing, and its data for React in inline scripts, each with a hash. With some
  thirty Okis on the landing the policy came close to the limit, so `oki.tsx` is client code.
- An address with letters written as codes (`/%70t` for `/pt`) shows the page without its scripts: the rule of the page does not match it. No link points there.

## Who can do what
| Action | Anonymous | Logged-in user | Admin |
|---|---|---|---|
| View the pages and try the demos | yes | not applicable, no login | not applicable |

## Tests
- `pnpm test`: content, headers, demo rules and reactions. `pnpm build && pnpm test:e2e`: everything in Chromium, and the
  tests tagged `@every-browser` in Firefox and WebKit too, also in CI.
  The CI splits them over four machines (`.github/workflows/ci.yml`, spec 018).
- Not covered: a real iPhone and a real screen reader (P-036).
