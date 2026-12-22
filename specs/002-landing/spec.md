# Spec 002: Landing with apps you can try

- **Size:** large (it changes the security headers and the build, and it is the site's first interactive code)
- **Status:** approved (owner, 2026-12-21: "aceito todas suas recomendações"; the owner reviews the result at the end, P-049)
- **Date:** 2026-12-21
- **System areas affected:** site (`docs/system/site.md`), `docs/system/hosting.md` (build in two passes), and
  the new `docs/system/products.md`, `roadmap.md`, `news.md` and `effects.md`
- **Branch:** `feat/002-landing`
- **Companion files:** `texts.md` (the page's texts, in both languages; the words of the demos are reviewed on the preview) and `research.md` (the two tests behind this spec)

## Modules applied
- [x] Security: `specs/_modules/security.md`
- [x] Privacy (LGPD): `specs/_modules/privacy.md` (teenagers are likely to reach the site; no new data)
- [x] Front end and UX: `specs/_modules/front-ux.md`
- [ ] Back end and API: no route, action or API
- [ ] Data: no database
- [x] Infra and deploy: `specs/_modules/infra.md` (headers, build script, CI browsers)
- [ ] Mobile
- [ ] AI inside the app: the page only states the principle; no model is called

## Objective
The "Under construction" page says what Okin is, but shows nothing. This landing (MVP step 2) replaces it, so a
visitor who likes gamified things can **try each app for a moment** and leaves curious about at least one. It works
on a phone, in English and Portuguese, and keeps the promise of the product: the person controls the game,
starting with the effects of this very page.

## Out of scope
Left out of this spec on purpose. The first group already exists in the prototype and comes in later rounds (P-048).
**Whatever the prototype has and this spec does not name is out.**
- **Later rounds:** the product pages at `okin.club/<product>`; the LIT minigame, boss, difficulty modes and
  assistant; the Normal, Pixel and Soft effect modes; the Skills tree; the Tracker episodes, Top 4 and year in
  review; the Creators dashboard; the bar with the five apps at the bottom; an app reacting to another.
- **Not in this site:** login, accounts, saving a demo, email, waitlist form, comments, votes, metrics, ads, prices
  or plans, loot boxes, any call to an AI model.
- **Other repositories:** what each app's subdomain shows or redirects to.
- **The status page** (P-038) and the downtime monitor (F2.7): separate tasks, right after this one is live.

## Approaches
| | What ships now | Good | Bad |
|---|---|---|---|
| A. The whole prototype | five complete demos, minigame, six effect modes, product pages | everything the owner liked, at once | much more to build and review before anything is live; harder to keep fast |
| **B. One loop per app (recommended)** | the complete page; in each app, the **one action** that shows why it exists; three effect modes | every app can be tried, as the owner decided; small pieces, each with its test; goes live sooner | the richest parts (minigame, pixel mode) wait for the next rounds |
| C. Page without demos | texts, pictures of the apps, roadmap, news | fastest and lightest | it tells instead of showing, and misses the goal |

## What the page shows
In this order. Texts in `texts.md`; look and behavior from canvas v4, within the rules of `DESIGN.md`.

1. **Header:** logo and the link to the other language.
2. **Opening:** the main sentence, the lead and five cards, one per app, each with its Oki in costume, its state and
   a link to its section.
3. **Five app sections:** Skills, LIT, Tracker, Forum, Creators. Each one has the sentence, who it is for, the state,
   the "Try" button and the **showcase**: a still picture of the app, drawn in HTML, that opens the demo when clicked.
   The demo is what opens; the showcase itself never moves and has no field.
4. **Ideas on the way:** six cards without date and without counts, and one Discord link.
5. **Principles:** the five rules every Okin app follows, the AI one included.
6. **Roadmap** and **news**, read from files in this repository.
7. **Waitlist:** a disabled button, "coming soon", and the Discord link.
8. **Footer:** the six social links, "Made by eaeniko" and the Ko-fi link, once the owner gives its address.
9. **Effects control:** Anime, Simple, Paused. It sits in the header, which stays at the top while the page scrolls, and
   in the top bar of an open demo. Nothing floats over the content (seen in the prototype on a phone: it covered the cards).

The Okis of the opening also answer to "Call the Okis" (each one jumps once, one after the other), and in Anime their
eyes follow the mouse.

### The one loop of each demo
| App | On the screen, and nothing else | What the person does | What happens | Can be undone |
|---|---|---|---|---|
| Skills | six sample courses from three platforms, with progress; three achievements | continues a lesson | progress moves; finishing a course unlocks an achievement | no |
| LIT | level and XP bar; the four attributes; a field with three examples; four tasks | writes a task and completes it | the attribute is guessed from the words, one tap corrects it, and completing gives XP to that attribute | yes, completing |
| Tracker | the search with three examples; the results; the shelf | searches one word and saves | the book, the film and the game show together; saving puts it on the shelf; a missing title can be suggested (simulated) | yes, saving |
| Forum | one topic with three replies | votes and marks a reply as helpful | the count changes, up or down, and the thank-you shows | yes, both |
| Creators | three videos in four stages: idea, recording, editing, published; XP | moves a video to the next stage | each stage counts; publishing gives XP | no |

### The three modes
| | Anime | Simple | Paused |
|---|---|---|---|
| Okis | blink, breathe, jump when called, eyes follow the mouse | blink only | still |
| Reaction to an action | drawing, word and gain | the gain appears, without movement | the gain appears, without movement |
| Page and dialog | short transitions | none | none |

## Acceptance criteria (testable)
Tested end to end (Playwright, against the production build) unless the line says otherwise.

**Page and content**
- **AC-1:** `/` and `/pt` answer 200 with the nine parts above, in that order, each in its language (news only when it has an entry, AC-4). Both are static:
  no function answers them.
- **AC-2:** The five apps show in the order Skills, LIT, Tracker, Forum, Creators, each with sentence, audience, state,
  showcase and "Try" button. An app's own address shows only when its state is `available`.
- **AC-3 (unit):** A product, roadmap or news entry with a missing translation, an unknown state, an unknown app or an
  unknown field (a date in the roadmap, for example) fails the build with the position of the entry in its file.
- **AC-4:** The roadmap groups its items by state. News shows the three latest entries, newest first, with the date in
  the page's language. With no entry, the section does not show.
- **AC-5:** The waitlist button is disabled and says "coming soon". Outside the demos the page has no field to type in.
- **AC-6:** The footer has exactly the six social links of `links.ts` and "Made by". A support link shows only when it has an address. No price or
  plan.

**Demos**
- **AC-7:** A click, a tap or Enter on "Try" or on the showcase opens that app's demo over the whole screen and moves
  the focus into it. Esc, the close button and the browser's Back close it, and the focus returns to where it was. The address
  becomes `#try-lit` while it is open, so it can be shared.
- **AC-8:** `/#try-lit` (and the other four) opens the page with that demo open; Esc and the close button close it and
  clean the address. There, Back leaves the site: browsers do not let a page hold a visitor who has not touched it. An
  unknown name opens only the page.
- **AC-9:** The demo says that nothing is saved. Closing and opening it starts over. Using it writes no cookie and no
  browser storage, and makes no request except for this site's own files.
- **AC-10 (component):** Each demo does the loop of the table above. Where the table says it can be undone, undoing gives
  back exactly what the action gave.
- **AC-11 (unit):** The LIT guess: "Estudar inglês" and "Study English" → Intelligence; "Correr 3 km" and "Run 3 km" →
  Vigor; a word with no clue → Focus. Accents and capitals do not matter.
- **AC-12:** Inside the open demo, and only in Anime, the Tracker types its three example searches by itself, once: until
  the first interaction, or after the three examples, when it rests on the last one. Entering the field completes and
  selects the example, and its results stay.
- **AC-13:** A demo's code is downloaded when the person opens it, not before. While it downloads, the
  dialog says so. If the download fails, or takes more than 15 seconds, the dialog says so and offers "Try again".

**Effects**
- **AC-14:** The mode starts as Anime; as Simple with "save data" on or a very slow connection, where the browser
  reports it; as Paused with "reduce motion" on. The person can change it at any time, on the page and inside a demo.
  The choice wins over the system's setting, lasts until the page is reloaded and is not stored.
- **AC-15:** Every action of a demo has its reaction, including the negative ones (down vote, undo). The words follow the
  language ("PÁ!" / "POW!"). Each mode does what the table "The three modes" says.
- **AC-16 (unit):** For a button up to 480 px wide, anywhere on a screen from 320 px, the reaction leaves the button's text,
  the name of a task and the count of votes visible, and the gain ("+20 XP") stands off the button, next to the word;
  both stay inside the screen. The word may shrink, and the gain may go under it.
- **AC-17:** In Paused nothing moves on the whole page, and the result of each action still shows in text. In every
  mode, a screen reader hears the result.
- **AC-18 (unit):** No reaction lasts more than 1.5 s. Each one brightens once and fades, and at most three start in the same
  second: beyond that only the gain shows (WCAG 2.3.1 counts the whole page).
- **AC-19:** With JavaScript off, every text, link and showcase is there, "Paused" still stops the Okis, and one line
  says that the demos need JavaScript.

**Accessibility**
- **AC-20:** axe finds no violation (`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`) on both pages, with each of the
  five demos open and closed.
- **AC-21:** Everything can be done with the keyboard alone, with visible focus. No sideways scroll at 320 px, nor on a
  390 px phone at 200% zoom, demos included. Buttons are at least 44 px high.

**Search and sharing**
- **AC-22:** Title, description, canonical, `hreflang` and sitemap stay correct on both pages. A shared link shows a
  1200×630 cover in the page's language, with no promise of a single login (P-034).

**Security**
- **AC-23:** The production policy has no `'unsafe-inline'` and no `'unsafe-eval'`. It allows only the hashes
  of the site's own inline scripts, the 404 page's included. An inline script added to a page does not run (P-033).
- **AC-24:** The build fails when the hashes in the headers do not match the scripts of the final pages.
- **AC-25:** The headers of spec 001 stay, plus `Cross-Origin-Opener-Policy: same-origin` (P-037). The page, with every
  demo opened, reports no policy violation and calls no other origin.

**Performance and browsers (measured on the preview, result written in the pull request)**
- **AC-26:** On both pages, on mobile: Lighthouse Performance ≥ 95, LCP ≤ 2.5 s, CLS ≤ 0.1, Total Blocking Time
  ≤ 200 ms. Opening a demo and using it keeps INP ≤ 200 ms on the owner's phone.
- **AC-27:** Our own JavaScript, compressed: up to 15 KB in the first load, and up to 60 KB for a demo with the effects.
- **AC-28:** AC-7, AC-14 and AC-17 also pass in Firefox and WebKit (Safari's engine). The owner checks a real iPhone with
  the list of P-036.

## Data and privacy
- **Personal data involved:** none collected. What a person types in a demo stays in the page's memory and is gone when
  the demo closes. The hosting already logs IP and user agent (`docs/privacy.md`).
- **Third parties:** none. Social links are plain links.
- **Sample data:** invented people and numbers, labelled as a demo. Titles of real works appear only as names, with no
  cover and no logo.
- `docs/privacy.md`: one line, saying that the demos keep nothing.

## Security (who can do what; abuse)
| Action | Anonymous | Logged-in user | Admin |
|---|---|---|---|
| View the pages and try the demos | yes | not applicable, no login | not applicable |

- **New surface:** two text fields (LIT task, Tracker search) and the part of the address after `#`. All three stay in
  the browser. No route, Server Action, webhook, environment variable or outside call.
- **Abuse:** text typed in a demo is shown as text by React, never as HTML; it has a length limit (60 characters) and
  reaches no one else. The part after `#` is compared with the five known names, and anything else is ignored.
- **What if a bot calls this 10 thousand times?** Static files from the CDN: no code of ours runs and nothing is written.
- **If it fails:** a wrong hash would stop the scripts, so the build fails first (AC-24). If scripts are blocked anyway,
  the page still reads (AC-19).
- **New permissions:** none.
- **Applicable risks:** script injection (A05:2025), supply chain (A03:2025: Zod).
- **Required negative tests:** AC-3, AC-8 (unknown name), AC-23, AC-24, AC-25. 401 and 403: not applicable, no login.

## Errors and edge cases
- **Text with only spaces, an emoji or a tag (`<b>`):** the first adds nothing; the others show as typed.
- **Double click or double tap** on an action: counts twice only where repeating makes sense (a lesson), never on a vote.
- **Many reactions in a row:** AC-18.
- **The network drops before a demo opens:** AC-13. After that the demo works offline.
- **Back pressed right after opening:** closes the demo when it was opened with a click (AC-8 has the other case).
- **Phone turned sideways or keyboard open:** the demo scrolls inside, with the close button always visible.
- **Browser without `<dialog>` or canvas:** below what Next.js 16 supports; not handled.

## Decisions
**Taken by the owner in the brainstorming (2026-12-21)**
- The goal, the order of the apps, one showcase per app that opens full screen, our own anime-style reactions with
  words in both languages, always a pause control, the Oki in a costume per app, attributes by keywords with one-tap
  correction, the section of ideas and the AI principle. Token names: P-004.
- Product pages will live at `okin.club/<product>`. `docs/product.md` still says that each landing lives on its own
  subdomain and lists four apps: it changes in this pull request (Creators comes in as the fifth).

**Proposed here (approved together with this spec)**
- **Approach B**, for the reasons in the table.
- **"I want this" becomes a Discord link.** In the prototype the button only lit up. On the real site it would look like
  a vote and save nothing. It comes back when there is somewhere to keep the votes.
- **One list of hashes for the whole site,** not one per page: Next.js matches header paths without looking at the letter
  case, so `/PT`, which is a 404, would get the wrong list.
- **Hashes by building twice** (`research.md`): keeps the pages static, needs no experimental option and no package. A
  nonce would run code on every visit, which ADR 0005 avoids.
- **P-037:** `Cross-Origin-Opener-Policy` comes in. Trusted Types is tried in the tests and adopted only if React and
  Next.js pass without an exception: tried, and not adopted (`research.md`). HSTS stays as Vercel sends it: `includeSubDomains` would bind every Okin app, so it
  belongs in a decision of the root folder.
- **"Try" is a link** to `#try-<app>`, not a script button: the address, sharing and Back come from the browser.
- **The demo is a native `<dialog>`:** Esc and the inert background come from the browser, with no library. Giving the
  focus back is ours: Safari does not focus a button when it is clicked.
- **The effects draw on a canvas** with our own code, written again for the site with tests. The prototype stays a
  reference: none of its files is copied as it is.
- **The mode is a group of radio buttons read by the CSS,** like today's pause control, so it works without JavaScript
  (`autocomplete="off"`, or Firefox brings the old choice back on a reload).
- **Ko-fi goes in** (owner, 2026-12-21: "pode colocar o ko-fi", with a move to Vercel Pro expected soon). Risk accepted: the
  Hobby plan may count a donation link as commercial use, and there is no official answer (P-047). It is a plain link, with
  nothing given in return and no widget. It shows when the owner gives the address.
- **Content in `content/`:** `products.json`, `roadmap.json` and `news.json`, checked with Zod in the build. The roadmap
  follows the kit's model with field names in English and without the period: `DESIGN.md` forbids promising a date.
- **The LIT guess uses rules, not AI,** and the page never calls it AI.
- **A minimum age shows on an app only after that app decides its own** (P-046). None has yet.

**New package:** `zod` 4, already chosen in ADR 0005. The exact version, its date and its license are shown to the owner
before the install. It runs only in the build and never reaches the browser.

**Changes to `DESIGN.md`** (closes trail item F1.11). The prototype breaks five of today's rules; the proposal keeps the
reason behind each one:
| Rule today | Proposed rule |
|---|---|
| One character per screen; mascots in several colors look messy | Every Oki has the same white body; only the costume carries the app's color. One large Oki per section, and the five small ones in the opening are the single group |
| No gradient, no shadow | The brand still uses none. A soft light in the app's color may sit behind its own section, and the open demo has a shadow |
| Nothing moves by itself except the blink | The Okis blink and breathe, each at its own pace; everything else moves only as an answer to the person, except the Tracker's example search (AC-12) |
| With `prefers-reduced-motion` nothing moves | It starts Paused; only the person's own choice, on this page, turns motion on |
| Color is a detail, never decoration | Each app has one color, the `product` token (P-004), used on its button, its costume and its light. Text on it is always the dark ink: white on the Forum purple is only 3.9:1 |

`border` becomes a discreet divider, and today's strong outline becomes `brand-outline` (P-004).

**New glossary terms** (the owner picks the Portuguese word):
| Portuguese | Name in the code |
|---|---|
| Vitrine | `showcase` |
| Demonstração | `demo` |
| Efeitos | `effects` |
| Ideias a caminho | `ideas` |

## Open questions
None blocks the work. The owner accepted every recommendation on 2026-12-21 and reviews the choices in P-049: scope (B), "I
want this" as a Discord link, the five changes to `DESIGN.md`, the glossary words, the cover, the texts, and the roadmap
and news entries. The address of the Ko-fi page is missing.

## Module: Security
**Threats in 15 minutes**
- **Spoofing:** another site framing or opening the page: `frame-ancestors 'none'` and `Cross-Origin-Opener-Policy`.
- **Tampering:** a script injected in the page: AC-23. Content changes only through a reviewed pull request.
- **Repudiation:** not applicable, nothing is recorded.
- **Information disclosure:** the content files are public. A roadmap entry never mentions an open flaw.
- **Denial of service and cost:** static files; Hobby stops at its limit instead of charging.
- **Elevation of privilege:** not applicable, no roles.

**Secrets:** none. **New dependencies:** `zod`, in the build only. **New permissions:** none.
`docs/system/threats.md` is still the empty template: this pull request fills it in for what the site is today.

## Module: Privacy (LGPD)
- **Inventory:** no new row. **Third parties:** none new. **Cookies and tracking:** none, so no banner.
- **Special audiences:** teenagers are likely to reach the site (ADR 0004, ECA Digital). The demos have no surprise
  reward, no countdown, no message that pushes the person to come back and no contact between people. XP and levels exist
  only inside a demo and vanish with it.
- **Rights of the data owner:** nothing to export or delete.

## Module: Front end and UX
- **Main device and network:** a phone on 4G, arriving from Discord, YouTube or LinkedIn.
- **Search:** both pages are public and indexed; previews stay behind Vercel's login.
- **Design source:** canvas v4 and `DESIGN.md`, updated in this pull request.
- **States of a demo:** loading (the dialog opens at once, with the app's name and its Oki), error (AC-13), empty (a Tracker
  search with no result offers to suggest the title) and success (the reaction plus the text).
- **Accessibility:** showcases are pictures with one button each, not a second copy of the app for screen readers. Colors
  keep 4.5:1. The reaction is decoration; the result is text.
- **Performance:** the largest element is the main sentence, already in the HTML. In the browser run only the effects
  control and the piece that opens a demo; each demo and the effects engine load on demand.
- **Languages:** dates with `Intl`; both dictionaries have the same keys (unit test).

## Module: Infra and deploy
| Part | Platform and project | Public or app-only? | Plan and the limit that matters |
|---|---|---|---|
| Site | Vercel, project `okin-club` | public (previews: owner only) | Hobby, non-commercial use |

- **Variables:** none. The build ID is a random value that the build script creates once and uses in both passes.
- **Pipeline:** `pnpm build` becomes two passes plus the check of AC-24, so the build takes about twice as long.
  `ci.yml` also installs Firefox and WebKit for the end-to-end tests. No new workflow permission.
- **Production:** merging puts the landing on okin.club in place of "Under construction". The owner opens the preview
  first and decides the merge; no automatic merge.
- **Rollback:** the previous deployment (`docs/runbooks/deploy-and-rollback.md`).
- **Finding out it is down:** F2.7, resumed right after this goes live, together with P-038.

## Reviewers
`front-ux-reviewer`, `security-reviewer`, `infra-reviewer`, `privacy-reviewer` and `quality-reviewer`.

## Pending items
- **Would resolve:** P-033, P-034, P-036 and P-037 (each row leaves only with the owner's ok).
- **Takes a part of:** P-004 (names used here), P-040 (first reactions), P-046 (nothing shown until decided).
- **Stay open:** P-038, P-047 and P-048 (the later rounds).
