# Spec 001: "Under construction" page

- **Size:** normal
- **Status:** approved (owner, 2026-12-20, with the changes listed under "Owner's decisions")
- **Date:** 2026-12-20
- **System areas affected:** site shell (`docs/system/site.md`, new: addresses, languages, headers) and
  `docs/system/hosting.md` if the preview shows something different from what it says
- **Branch:** `feat/001-under-construction`

## Modules applied
- [x] Security: `specs/_modules/security.md`
- [ ] Privacy (LGPD): not marked, no new personal data (see "Data and privacy")
- [x] Front end and UX: `specs/_modules/front-ux.md`
- [ ] Back end and API
- [ ] Data
- [x] Infra and deploy: `specs/_modules/infra.md` (response headers, one CI step)
- [ ] Mobile
- [ ] AI inside the app

## Objective
okin.club shows the generator's placeholder ("Hello world!") since 2026-12-20 (P-005). People who arrive
from the owner's content need to understand in a few seconds what Okin is, see that the first apps are on
the way and know where to follow them, in English or Portuguese, on a phone. This is MVP step 1 and the
base (languages, brand, headers) that the landing of step 2 reuses.

## Out of scope
- Any form, email field, waitlist, cookie, analytics or browser storage.
- Choosing the language for the visitor (by browser language, country or an earlier visit).
- Product cards, roadmap, news and light mode (step 2 or later).
- A 404 page with the full Okin look (fonts, Oki): with one layout per language, Next.js only offers it as an
  experimental feature. See "Changes after approval" for the simple one.
- A large cover (1200×630) for link previews: the brand's cover promises a single login that does not exist
  yet (P-034). The preview uses the Oki icon.
- A Content Security Policy without `'unsafe-inline'` (P-033).
- The design vocabulary of the other Okin products (P-004 stays open).

## What the page shows
Layout approved by the owner on 2026-12-20 (mockup "G"): dark, centered, logo at the top left and the
other language at the top right.

| Part | English (`/`) | Portuguese (`/pt`) |
|---|---|---|
| Language link | Português | English |
| Main sentence (`h1`) | Okin turns everyday life into a game you control. | O Okin transforma o dia a dia em um jogo que você controla. |
| State | Under construction. The first apps are on the way. Follow along: | Em construção. Os primeiros apps estão a caminho. Acompanhe: |
| Label of the app list (screen readers) | Coming next | Os próximos |
| Pause control | Pause animation | Pausar animação |
| Page title | Okin: everyday life as a game you control | Okin: o dia a dia como um jogo que você controla |
| Description (search, link preview) | the main sentence + "The first apps are on the way." | the main sentence + "Os primeiros apps estão a caminho." |

- **Scene:** the white Oki in the middle; beside it four dashed, empty hexagons named **Skills**,
  **Forum**, **Tracker** and **LIT**. On a phone the Oki is on top and the four are in a row below, with
  the names always visible. No date or order is promised.
- **App links:** Skills `https://skills.okin.club`, Forum `https://forum.okin.club`, Tracker
  `https://tracker.okin.club` and LIT `https://lit.okin.club` (all four answered 200 on 2026-12-20). With the
  mouse over one, or the keyboard focus on it, that app opens its eyes.
- **Social links**, in this order: Discord `https://discord.gg/f4N4YagkNQ`, GitHub
  `https://github.com/eaeniko`, YouTube `https://www.youtube.com/@eaeniko`, X `https://x.com/eaeniko`,
  Instagram `https://www.instagram.com/eaeniko/`, LinkedIn `https://www.linkedin.com/in/eaeniko/`.
- **Icons:** the browser tab, the phone's home screen and the link preview show the Oki from the brand kit.
- **Motion:** when the page opens, the Oki looks once to each side, and the two apps on that side open
  their eyes while it looks. After that it only blinks, every 3 seconds.

## Acceptance criteria (testable)
Tested end to end (Playwright, against the production build) unless the line says otherwise.

**Addresses and languages**
- **AC-1:** Given a visitor, when they open `/`, then they get 200, `<html lang="en">`, the English texts,
  and the address stays `/`. When they open `/pt`, then 200, `<html lang="pt-BR">` and the Portuguese texts.
- **AC-2:** When someone opens `/en`, then one 308 leads to `/`. When they open `/pt-br` or `/pt-BR`, then
  one 308 leads to `/pt`. No address redirects to itself.
- **AC-3:** When someone opens an address that does not exist (`/xx`, `/pt/xx`, `/PT`), then 404.
- **AC-4:** Given a browser set to Portuguese, when it opens `/`, then it still gets English. No response
  sets a cookie, and nothing is written to `localStorage` or `sessionStorage`.
- **AC-5:** Both pages are prerendered: the build lists them as static, and no function answers them.

**Content**
- **AC-6:** Each page shows every text of the table above in its language, the four app names, and exactly
  the four app links and six social links listed. The language link leads to the other page and carries its
  own `lang`.
- **AC-7 (unit):** The two dictionaries have the same keys and no empty text.

**Search**
- **AC-8:** Each page has its own title and description, a canonical address pointing to itself, and
  `hreflang` for `en` (`/`), `pt-BR` (`/pt`) and `x-default` (`/`), all under `https://okin.club`.
- **AC-17:** Each page declares its favicon (SVG and ICO), its Apple touch icon and its link preview (Open
  Graph and X card) with title, description, address, language and the Oki icon, and every one of those
  files answers 200.
- **AC-9:** `/sitemap.xml` lists the two pages with their alternates, `/robots.txt` allows them and points
  to the sitemap, and `/ads.txt` answers exactly what `public/ads.txt` has today.

**Motion and accessibility**
- **AC-10:** Given a visitor without a motion preference, when the page opens, then the glance runs once and
  the blink repeats every 3 seconds.
- **AC-11:** When they turn on "Pause animation" with the mouse or the keyboard, then all motion stops with
  the eyes open; turning it off brings the blink back. It works with JavaScript off.
- **AC-12:** Given "reduce motion" on in the system, then nothing moves and the pause control is not shown.
- **AC-13:** axe finds no violation on either page (`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`). Every
  link and the pause control can be reached with the keyboard and show the focus. At 320 px wide there is
  no horizontal scroll.

**Security**
- **AC-14:** `/`, `/pt`, a 404 and `/ads.txt` carry the headers listed in "Security". The production policy
  has no `'unsafe-eval'` and no outside address.
- **AC-15:** While either page loads, the browser makes no request to another origin and reports no policy
  violation.

**Performance (measured on the pull request's preview, result written in the PR)**
- **AC-16:** Mobile Lighthouse Performance ≥ 95, LCP ≤ 2.5 s and CLS ≤ 0.1 on both pages; `next analyze`
  reviewed; no `"use client"` in `src`. INP needs real visits, so the lab stand-in is Total Blocking Time
  ≤ 200 ms.

## Data and privacy
- **Personal data involved:** none collected by the page. The hosting already logs IP and user agent on
  every visit (`docs/privacy.md`); nothing changes there.
- **Does it go to third parties?** No. The social links are plain links: Discord, GitHub, YouTube, X,
  Instagram and LinkedIn learn about the visitor only if they click.
- `docs/privacy.md` changes one line: the list of outside links ("Discord, GitHub and X").

## Security (who can do what; abuse)
| Action | Anonymous | Logged-in user | Admin |
|---|---|---|---|
| View both pages, `sitemap.xml`, `robots.txt`, `ads.txt` | yes | not applicable, no login | not applicable |

- **New surface:** two static pages and two generated text files. No input: no form, no query parameter
  read, no Server Action, no API route, no environment variable.
- **Response headers** (all addresses, set in `next.config.ts`):
  - `Content-Security-Policy`: `default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self';
    img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none';
    frame-ancestors 'none'`. In local development only, what `next dev` needs is added.
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- **Abuse:** the page can be scraped or hit in volume. It is a public static file served by Vercel's CDN,
  so ten thousand calls run no code of ours and read no data; the limit is the Hobby plan's traffic.
- **If it fails:** there is no dependency at request time. A build error keeps the previous deployment live.
- **New permissions:** none.
- **Applicable risks:** script injection (A05:2025), clickjacking, supply chain (A03:2025, two new
  development packages).
- **Required negative tests:** unknown address → 404 (AC-3); outside origin blocked and headers present
  (AC-14, AC-15). 401/403 and invalid input: not applicable, there is no login and no input.

## Errors and edge cases
- **JavaScript off or blocked:** the page is complete, including the pause control.
- **Fonts do not load:** the system font shows, with no jump in the layout (`next/font` fallback).
- **Uppercase `/PT`:** 404. Redirects in Next.js ignore case, so a rule for it would redirect `/pt` to
  itself. No link of ours uses it.
- **200% zoom, 320 px, long Portuguese sentence:** the text wraps; nothing is cut.
- **A link goes down (e.g. the Discord invite expires):** the page cannot notice. The invite must be set to
  never expire (owner).

## Decisions
**Approaches considered (owner chose 1, 2026-12-20)**
1. **One page, one dictionary per language** (`app/[lang]`), with an internal rewrite that serves English at
   `/`. One place to change the look; Next's official pattern and ADR 0005.
2. One folder per language: no rewrite, but every new page is created twice and one can fall behind.
3. A proxy choosing the language on every visit: ADR 0005 avoids code running on every visit.

**Owner's decisions (2026-12-20)**
- English at the root, no automatic redirect by language, no cookie or storage.
- Portuguese lives at a short address instead of `/pt-br`. Of the two the owner accepted (`/br`, `/pt`),
  `/pt`: it is the language code, while `br` is the code of the Breton language. `lang` and `hreflang`
  stay `pt-BR`. ADR 0005 gets a dated note, and the reserved names of P-010 gain `pt`.
- The page names the four next apps. `docs/product.md` had only the sentence and the links.
- YouTube, Instagram and LinkedIn join Discord, GitHub and X. `docs/product.md` and `docs/privacy.md` follow.
- Skills, Forum, Tracker and LIT link to their subdomains.
- The favicon, the home-screen icon and the link preview are part of this page. The preview uses the brand's
  square icon with a small card, so it needs no new artwork.
- A visible pause control. WCAG 2.2.2 (level A) asks for a way to pause automatic motion longer than 5
  seconds beside other content, with no exception for decoration.

**Technical decisions (proposed; approved with this spec)**
- **`'unsafe-inline'` for scripts, for now.** Next.js puts several inline scripts in each static page. Allowing
  them by hash is experimental and covers only external files, and a nonce would make the pages dynamic. The
  risk is low because the page takes no input, and everything else in the policy is closed. This goes
  against the B04 checklist and postpones the hash policy ADR 0005 expected here: P-033, before any form.
- **Motion in CSS only.** Pausing removes the animation instead of freezing it, so the eyes never stop
  closed.
- **Logo and Oki as inline SVG**, drawn from the brand kit; the letters use the brand font. Only the "O",
  the icons and the Oki's drawing are copied into this repository. They stay all rights reserved
  (ADR 0001).
- **Fonts:** Unbounded (brand and title) and Fredoka (everything else), through `next/font`.
- **Token names in this site:** `background`, `foreground`, `muted-foreground`, `secondary`, `border`,
  `ring`, plus `brand-*`. `DESIGN.md` is filled only with what this page uses (F1.11, minimal version).

  | Token | Value | Contrast on the background |
  |---|---|---|
  | `background` | `#0A0910` | |
  | `foreground` | `#F4F1FF` | 17.8:1 |
  | `muted-foreground` | `#D2CEE8` | 13.0:1 |
  | `border` (dashed hexagons) | `#6A6494` | 3.7:1 (graphics need 3:1) |
  | `secondary` (buttons) | `#211E33` | |

- **New development packages:** `@playwright/test` 1.66.0 (Microsoft, Apache-2.0, published 2026-12-10) and
  `@axe-core/playwright` 4.14.1 (Deque, MPL-2.0, published 2026-11-24), read in the npm registry on
  2026-12-20. Playwright 1.66.1 is 3 days old, below the 7-day rule. Vitest cannot test redirects,
  headers, real CSS or async Server Components, and `docs/architecture.md` already names Playwright. They
  never reach the browser bundle.

## Open questions
None. P-026 (where the lint limits are written down) was answered by the owner on 2026-12-21: in
`docs/architecture.md`, "Structure", with no ADR, because no limit changed.

## Changes after approval
- **2026-12-20, simple 404 page.** Next.js's built-in 404 is styled with inline styles, which this spec's
  policy blocks, so it showed as raw text (security review). Loosening the policy for it would be the wrong
  trade. `src/app/not-found.tsx` replaces it, with no experimental feature: dark, system font, one line and
  one link to the home page in each language. Limit: Next.js writes the `<html>` of that page without a
  `lang`, so each text carries its own.
- **2026-12-21, after the front-ux, quality and infra reviews:**
  - **Phone zoom.** The page fits down to 195 px wide (a 390 px phone at 200% zoom): there the four apps
    stand in two columns, and the header and the title wrap. It used to scroll sideways.
  - **Link preview image.** It is a plain file, `public/link-preview.png`. As Next.js's `opengraph-image`
    file it also answered under any invented address (`/xx/opengraph-image.png`), running code on every
    visit.
  - **Turning "Pause animation" off** plays the opening glance once more, then only the blink. Accepted: it
    happens only when the visitor asks for motion again.
  - **`icon.svg`** differs from the brand kit's file in one thing: the shapes also carry their light-mode
    colors as attributes, because the policy blocks the `<style>` inside the file when it is opened on its
    own, and everything turned black. In a browser tab it looks the same.
  - **Label for screen readers** on the social links, missing from the table of texts: "Okin links" / "Links
    do Okin".
- **2026-12-21, AC-16 measured in production.** The owner merged before measuring on the preview, so the
  numbers come from PageSpeed Insights (Lighthouse 13.8.0) on the live site. Mobile (Moto G Power, slow 4G):
  Performance 100, Accessibility 100, Best Practices 100, SEO 100; LCP 0.9 s, CLS 0, Total Blocking Time
  0 ms. Desktop: 100 in the four, LCP 0.2 s. The report does not say which of the two pages it measured
  (taken as `/`). Asked about `/pt`, the owner answered that it was already tested, with 100 in everything;
  no separate LCP or CLS was noted for it. `next analyze` (2026-12-20): only Next.js and React reach the
  browser, no code of ours.
- **2026-12-21, live page checked by the owner on an Android phone:** "Pause animation" stops everything and
  shows its check mark, a tap on an app opens its link at the first try, and the tab icon has its colors. The
  link shared on WhatsApp and Instagram shows the icon with the texts beside it. Not checked: iPhone (Safari),
  Firefox, a screen reader (P-036) and the preview on Discord.

## Module: Security
**Threats in 15 minutes**
- **Spoofing:** not applicable, no identity. Another site framing the page is stopped by
  `frame-ancestors 'none'`.
- **Tampering:** no input reaches the page. Content changes only through a reviewed pull request.
- **Repudiation:** not applicable, there is no action to record.
- **Information disclosure:** the page has only public text. No secret or variable is read.
- **Denial of service and cost:** static files from the CDN. Hobby stops at its limit instead of charging.
- **Elevation of privilege:** not applicable, no roles.

**Secrets:** none. **New dependencies:** the two above, development only.
**Required negative tests:** AC-2, AC-3, AC-4, AC-14 and AC-15.

## Module: Front end and UX
- **Main device and network:** a phone on 4G, arriving from a Discord, YouTube or LinkedIn link.
- **Search:** both pages are public and indexed. Previews stay behind Vercel's login.
- **Design source:** the approved mockup and the brand kit; `DESIGN.md` is filled in this change.
- **States:** the page is static, so there is no loading, empty or error state. The error case is the 404.
- **Accessibility:** WCAG 2.2 AA. The Oki and the hexagons are decorative (hidden from screen readers); the
  app names are real text in a labelled list. The logo has the text alternative "Okin Club" in both
  languages.
- **Performance:** the largest element is the `h1` text or the Oki drawing, both in the HTML. No component
  runs in the browser, and no library is added to the bundle.
- **Languages:** no dates, numbers or currencies on the page.

## Module: Infra and deploy
| Part | Platform and project | Public or app-only? | Plan and the limit that matters |
|---|---|---|---|
| Site | Vercel, project `okin-club` | public (previews: owner only) | Hobby, non-commercial use, plan traffic |

- **Variables:** none.
- **Pipeline:** `ci.yml` gains the end-to-end tests (Chromium only) after the build. No new workflow
  permission and no new secret.
- **Production:** merging the pull request puts the page on okin.club, so the merge is the owner's deploy
  decision. The PR says so.
- **Rollback:** `docs/runbooks/deploy-and-rollback.md`; the previous deployment is the placeholder page.
- **Cost and downtime:** nothing here can run up a bill. Downtime alerts are F2.7, still open.

## Reviewers
`front-ux-reviewer`, `security-reviewer`, `infra-reviewer` (headers and CI step) and `quality-reviewer`.

## Pending items
Resolves **P-005** (placeholder page), **P-020** (logo) and **P-026** (lint limits): the owner agreed on
2026-12-21 to delete the three rows in this PR.
Opens **P-033**, **P-034**, **P-035** and **P-036**.
