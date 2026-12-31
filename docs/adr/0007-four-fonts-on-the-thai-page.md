# 0007 The Thai page has four font families: the two of the site and a Thai partner for each

- Status: accepted
- Date: 2026-12-29 (measured and written down on 2026-12-31)
- Related spec: specs/016-thai-landing
- Supersedes: none. It is an exception to "at most 2 families" (ADR 0005 and `docs/architecture.md`), for `/th` only
- Review on: when Thai is proposed as a language of the whole site, or if `/th` misses a target of `docs/architecture.md`, "Performance"

## Context and problem
`okin.club/th` is a short landing in Thai. The two fonts of the site, Unbounded and Space Grotesk, have no Thai letters, and the project
allows at most two families on a page. Which letters does the Thai text have, and what does that cost the other pages?

## Decision drivers
- The Thai letters go well beside the Latin ones, in the titles and in the texts.
- `/` and `/pt` download nothing more than before.
- Nothing jumps more than 0.1 (CLS) when a font comes late: the page is made to be opened on a phone, on 4G.
- A license that allows serving the font from our own address.

## Options considered
- Two partners: Prompt 800 beside Unbounded, in the titles, and Anuphan beside Space Grotesk, in the texts
- Bai Jamjuree in the place of one of the two, in the titles or in the texts
- Chakra Petch, Kanit, Mitr, IBM Plex Sans Thai or K2D

## Decision
Chosen option: "Prompt 800 and Anuphan" (owner, 2026-12-29), because drawn side by side the others were weaker, heavier or
out of tone beside the two fonts of the site. The page has four families, and the exception holds for `/th` only. The browser chooses letter by letter: the Latin letters stay in the fonts of the
site, the Thai ones come from the partner, and only the Thai part of the two partners is downloaded.

**How they load.** Prompt and the two fonts of the site are `display: "swap"`. Anuphan is `display: "optional"`: when it comes late, that
visit keeps the Thai letters of the system in the texts. This part is a choice of the AI (2026-12-31), under the plan the owner
approved. The owner was told and has not confirmed it yet.

### Rejected alternatives (don't reopen without a new fact)
- Bai Jamjuree: in the titles it loses strength beside "Okin"; in the texts it was looked at and not chosen.
- Chakra Petch reads as a racing game; Kanit and Mitr are heavier than our texts; IBM Plex Sans Thai is sober; K2D is thin beside our titles.
- Anuphan with `swap`: with the fonts one second late, the page jumped 0.12 at 360 x 740, over the limit. A reserve font at the end of each list did
  not help. With `optional` it is 0.047 there, and 0.053 in the worst of 20 screen sizes. Measured in Chromium on a computer; no phone was measured.

### Consequences
- Good, because the two Thai files weigh 25.6 KB together (Prompt 6,692 bytes, Anuphan 18,952), and `/` and `/pt` download nothing more.
- Good, because both are under the SIL Open Font License 1.1 (`ASSETS.md`).
- Bad, because on a slow first visit (the font takes more than about 0.1 s) the texts have the Thai letters of the system. The next visit has Anuphan.
- Bad, because the names of the two Latin fonts are written by hand in `src/app/th/thai.css`: a name that `next/font` changes would leave the
  page without them. A test looks at it.
- When to revisit: the triggers in "Review on". Thai on the whole site would send these files to more pages.

### Confirmation
`tests/e2e/thai.spec.ts`, AC-6: `/` and `/pt` ask for the same two files and load no Thai font; `/th` asks for those two and two more, up to 35,000 bytes
together. `tests/e2e/weight.spec.ts`: nothing jumps on `/th`, with the fonts on time and one second late.
