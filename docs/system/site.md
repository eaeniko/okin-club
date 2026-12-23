# Site (addresses, languages, look, headers)
Last updated: 2026-12-23 · Specs that changed this area: specs/001-under-construction, specs/002-landing,
specs/003-landing-fidelity, specs/004-lit-demo, specs/009-landing-flow, specs/010-landing-opening

## What it does
okin.club shows two pages, the landing and the roadmap, in English and in Portuguese. The landing has what Okin is, five apps that can be tried for a
moment, the principles, "At your own pace", ideas, roadmap, news, where to follow Okin, and the social links. All pages are
prerendered at build time. The site collects nothing: no form that sends, cookie, storage, analytics or environment
variable. The other files of this area: `products.md`, `roadmap.md`, `news.md`, `effects.md`.

## Addresses
| Address | Answer |
|---|---|
| `/` | English page, 200 (internally `/en`, by a rewrite) |
| `/pt` | Portuguese page, 200 |
| `/#try-<app>`, `/pt#try-<app>` | the page with that app's demo open; an unknown name opens only the page |
| `/roadmap`, `/pt/roadmap` | the roadmap, 200 |
| `/en`, `/en/roadmap` | 308 to `/` and `/roadmap` |
| `/pt-br`, in any letter case | 308 to `/pt` |
| `/sitemap.xml`, `/robots.txt` | generated at build time |
| `/ads.txt` | the file in `public/` (P-006) |
| `/link-cover-en.png`, `/link-cover-pt.png` | the picture of a shared link, one per language |
| anything else, `/PT` included | 404 in both languages (`src/app/not-found.tsx`) |

## Rules
- The language comes only from the address. The browser's language, cookies and earlier visits never change it.
- `src/lib/locales.ts` is the one place with the site address, the pages (`SITE_PAGES`), the languages, their paths and
  their tags. A
  new language is a line in each of its lists (`LANGUAGE_ALTERNATES` too: nothing warns if it is forgotten,
  and the page ships without its `hreflang`), a dictionary, its line in `dictionaries.ts`, `page-metadata.ts` and
  `not-found.tsx`, its texts in `content/` and in each demo's `<app>-texts.ts`, a cover, and a redirect if it has a
  common variant.
- Redirects in `next.config.ts` ignore letter case: a rule for `/PT` would redirect `/pt` to itself.
- The page's texts live in `src/app/[lang]/dictionaries/` (the 404's in `src/app/not-found.tsx`), the social addresses
  in `src/app/[lang]/links.ts`. `SUPPORT_LINKS`, in the same file, is empty: the footer shows Ko-fi when it gets the
  address (P-047).
- **"At your own pace"** (right after the principles) has two radio buttons, Relaxed and Challenge, read by the CSS: no
  JavaScript. The picture beside them shows the same bad day in both: an umbrella and life at 100, or a bolt and life at 80. The two
  texts share one place, so the page never moves on a choice; the hidden one is hidden from a screen reader too, and so is the picture.
  A browser without `:has()` shows both texts and the picture of Relaxed. Its link opens the LIT demo, which has no modes yet: the text must not promise them.
- **"Ask for this one on X"**, under each idea, is a plain link to X with the post already written (`x-post-link.ts`): the name of the idea,
  `@okinclub` and `@eaeniko`. Nothing is sent or counted by the site; a vote with a count is P-071.
- **"Follow along"** has the X of Okin and the Discord. There is no button that does nothing: the waitlist comes back with its form.
- **The footer** has the author (`AUTHOR_ON_X`), the social links and the copyright. The year is the one of the visitor's clock
  (`current-year.tsx`), and the one of the last build without JavaScript. It says what ADR 0001 decided: name, logo, texts and drawings
  are reserved, the code is open.
- **The two corners:** the effects button on the left and the link back to the top (`#top`) on the right, hidden on the first screen by
  `scroll-motion.css`. A browser without scroll animations always shows it.
- **The sides** (`side-objects.tsx`, `side-drawings.tsx`): two drawings per app, from 90rem up. The section around them has to be `relative`.
- The flags of the languages are drawings (`flag.tsx`), because Windows shows an emoji flag as two letters.
- A new main sentence needs new covers: they are screenshots with the site's fonts and Okis.
- **No code runs on a visit.** Inside `src/app/[lang]/` a Next.js image file (`opengraph-image.png`) would
  answer under any first segment and run on each request: images go in `public/` or in `src/app/`.

## Response headers and the build in two passes
- `src/lib/security-headers.ts` goes out on every address: Content Security Policy, `Cross-Origin-Opener-Policy`,
  `nosniff`, referrer and permissions policies. `Strict-Transport-Security` comes from Vercel.
- The policy blocks every other origin, every `style` attribute in the HTML, and **every inline script that is not on the
  list**. Next.js writes inline scripts in static pages, so `scripts/build-site.mjs` builds twice with the same build ID:
  the first pass gives the hashes (`.site-build.json`, out of git), the second sends them in the policy, and the build
  fails if the two differ, if the policy that ships is not exactly those hashes, or if a page has an inline script that is
  not one of Next.js's known shapes (`scripts/`). `next build` alone skips this: always `pnpm build`.
- The policy has a size limit in the build (8,000 characters; 5,785 on 2026-12-23), because it grows with the page's text.
  The files under `/_next/static/` get a policy without hashes.
- One list serves the whole site, because Next.js ignores letter case when it picks the headers of an address.

## Who can do what
| Action | Anonymous | Logged-in user | Admin |
|---|---|---|---|
| View the pages and try the demos | yes | not applicable, no login | not applicable |

## Tests
- `pnpm test`: content, headers, demo rules and reactions. `pnpm build && pnpm test:e2e`: everything in Chromium, and the
  tests tagged `@every-browser` in Firefox and WebKit too, also in CI.
- Not covered: a real iPhone and a real screen reader (P-036).
