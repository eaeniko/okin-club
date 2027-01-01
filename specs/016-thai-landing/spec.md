# Spec 016: a short landing in Thai

- **Size:** normal
- **Status:** done (approved by the owner on 2026-12-29, finished on 2026-12-31)
- **Date:** 2026-12-29
- **System areas affected:** site
- **Branch:** `feat/016-thai-landing`, from `main`, after spec 015 is merged
- **Texts:** `texts.md` (a draft written by AI, read by no Thai speaker yet) · **Fonts drawn side by side:** `pictures/fonts.png` · **The pairs on the page:** `pictures/pairs.png`

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
The owner takes part in groups of independent developers in Thailand, whose rules allow showing a project. A page in their language invites more than a post that says "there is a Thai version". This spec makes
one short page, `okin.club/th`, only with texts that will not change soon, to learn if people there try the demos.

It is a parallel task: it holds nothing else, and it goes live only after the new LIT.

## Out of scope
- Thai inside a demo, in the picture of an app, on the roadmap, in the news, in the ideas, in "At your own pace" and in the post of a group.
- Thai as a third language of the whole site (`LOCALES`). It is a later decision, if the page works.
- A link to Thai in the header of the English and Portuguese pages: on a phone it has room for one language, and the page is shared by its address.
- Any count of visits. The site has none, on purpose.

## Acceptance criteria (testable)
- **AC-1 (e2e):** `/th` answers 200 with `lang="th"`, its title and its description in Thai. It has, in this order: the header, the notice, the opening, the five apps, the five principles, "Follow along" and the
  footer. Every text of `texts.md` is there, and no text of the page itself is in English, except names and what AC-3 marks.
- **AC-2 (e2e):** The notice stands above the opening, in one short block: the page was translated with AI, the author does not speak Thai, and where to tell (the Discord). It does not close and it is not a warning color.
- **AC-3 (e2e):** Each app has its demo button. Beside it, in Thai: "The demo is in English". The demo opens as on `/`, in English, with `lang="en"` on it and on the still picture. Closing it goes back to `/th`.
- **AC-4 (e2e):** The header has English and Português, each by its own name, and they lead to `/` and `/pt`.
- **AC-5 (e2e):** `/`, `/pt` and `/th` name one another in `hreflang`, and the sitemap has `/th`. `/roadmap` and `/pt/roadmap` name no Thai page. `/th/roadmap` is a 404.
- **AC-6 (e2e):** `/` and `/pt` download no Thai font, and weigh the same as before: 15 KB of our JavaScript on arrival, the HTML up to 70 KB. `/th` keeps the same limits,
  and downloads at most two Thai files more than `/`: Prompt 800 and Anuphan, 25.6 KB together.
- **AC-7 (unit + looked at):** `/th` has its own picture for a shared link, `link-cover-th.png`, drawn by `scripts/link-cover.mjs`, with its words in the description for a screen reader.
- **AC-8 (e2e + looked at):** At 195, 320, 390 and 1280 px nothing scrolls sideways, no word is cut in the middle by the browser, and no mark above or below a letter is cut, in the titles too. axe finds nothing.
- **AC-9 (unit):** The Thai texts have the same keys as the ones they translate: one that is missing breaks the build.
- **AC-10 (e2e):** With reduced motion, and in the mode Paused, the page behaves as `/`.

## Data and privacy
- **Personal data involved:** none new. As on every page, the hosting sees the IP address and the user agent.
- **Goes to third parties?** No. The font is served by our own address.
- The privacy notice (P-051) is still missing on the whole site. It comes **before the post in the groups**, with a version in Thai. It is asked for by the law of Thailand too (PDPA), which reaches a
  site that offers a service to people there. No waitlist in Thailand before a lawyer looks at the ages: there, a minor is anyone under 20.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger: one more static page, with no field, no account, nothing stored, no new provider and no new package. The policy of `/th` is made in the build, as for every page
(`docs/system/site.md`), up to 8,000 characters.

## Errors and edge cases
- A browser with no rule to break Thai lines: long titles still wrap (`overflow-wrap`), with no sideways scroll.
- The font does not arrive: the Thai font of the system takes its place, and nothing jumps more than 0.1 (CLS).
- No JavaScript: the page is whole, with the sentence that the demos need it, in Thai.
- `/th#try-lit` opens LIT straight away, as on `/`.
- `/TH`, `/th-th`: a 404, as any other address (nobody shares them).

## Decisions
- **A page of its own, not a third language (AI, 2026-12-29).** `src/app/th/` has its layout, its fonts and its texts, and reuses the pieces of the landing. Adding Thai to `LOCALES` would force every demo, the
  roadmap and the news to have it, and send its font and its texts to everybody. If the page works, moving it costs little: the texts are the same.
- **The demos in English (owner, 2026-12-29).** They are about to change (specs 005 to 007 and 015), and their search and the guess of LIT do not understand Thai yet: there is no space between words, and
  `foldText` drops Thai vowels.
- **It says it was translated with AI (owner, 2026-12-29).** Honest, and it invites people to answer.
- **Shared before the order of `specs/README.md` is over (owner, 2026-12-29).** An exception for these groups only; the announcement of the landing still waits for everything.
- **What counts as a good sign:** somebody tries a demo and joins the Discord, through an invite made only for this page. A correction of the Thai is kind, and says little about wanting the app.
- **Two Thai fonts, one for each font of the site (owner, 2026-12-29).** Unbounded and Space Grotesk have no Thai letters. **Prompt 800** stands beside Unbounded in the titles (6.7 KB), and **Anuphan** beside
  Space Grotesk in the texts (one file of 18.9 KB with every weight); both under OFL 1.1. The browser chooses letter by letter: the Latin letters stay in the fonts of the site, the Thai ones come from the
  partner. Only the Thai letters are downloaded. Looked at and not chosen: Bai Jamjuree in the titles (loses strength beside "Okin") or in the texts. Discarded before: Chakra Petch (reads as a racing game),
  Kanit and Mitr (heavier than our texts), IBM Plex Sans Thai (sober), K2D (thin beside our titles).
- **From 1024 px, the note "the demo is in English" of the opening stands between "Try" and "Learn more" (owner, 2026-12-31).** After "Learn more" it could read as being about it. Below that width the three
  do not fit in one line, and it is under the two buttons.
- **Anuphan is `display: "optional"`, the other three stay `swap` (AI, 2026-12-31; confirmed by the owner the same day).** Measured in Chromium on a computer, whose Thai font is Loma, with letters wider than the ones of Anuphan; no phone was
  measured. With `swap` and the fonts 1 s late, the notice went from three lines to two at 340 to 360 px wide, and the page jumped 0.11 to 0.14, over the 0.1 allowed (0.12 at 360 x 740). The reserve font of the
  Latin ones at the end of each list was tried first: no help. With `optional` the worst of 20 screen sizes is 0.053 (0.047 at 360 x 740).
  Lines of the notice at 360 x 740: three before any font, and two with either font alone, Space Grotesk or Anuphan. With `optional` the third line still goes, when the Latin letters come; why the jump is
  smaller was not measured. From 340 to 355 px it has three lines without Anuphan and two with it: there `optional` keeps the third line to the end of the visit.
  The price: when the font takes more than about 0.1 s (a slow 4G, first visit), that visit keeps the Thai font of the system in the texts; the titles still change to Prompt, and the next visit has both. At
  340 x 640 the letters of Loma then give the notice a third line. The Oki of the opening gives way, down to 3rem, so the effects button covers no app at the sizes tested, from 320 x 640 up, with either
  font (3 to 4 px to spare where the notice has three lines).
- **The link of the notice is kept on one line only below 356 px (AI, 2026-12-31).** There it broke in two. From 356 to 365 px it does not break with the final letters, and a link kept whole changes line when
  the fonts come late: the page jumped 0.29.
- **An exception to "at most 2 families" (`docs/architecture.md`), for `/th` only (owner, 2026-12-29).** The page has four: the two of the site and their two partners. `/` and `/pt` download nothing more (AC-6).
  The pull request with the code writes the exception beside the rule, with its ADR.
- **The titles in Thai have more room between lines** (about 1.4, against 1.1 to 1.2): the marks above and below the letters need it.

## Changes after approval
Spec 017 (owner, 2026-12-31) changes the header of every page:
- **AC-4:** the header of `/th` has "Roadmap", in English, and a selector with the three languages.
- **"Out of scope", a link to Thai in the other headers:** every page lists Thai now.

## Open questions
1. Somebody who speaks Thai reads `texts.md` before the page goes live? The page works without it, and the notice says so; four sentences matter most, listed in `texts.md`.

## Module: Front end and UX
- **Device and network:** a phone, from the Facebook app, on 4G. The browser inside Facebook is where it is tried first.
- **States:** the page is static; the demos keep their loading and their error, in English.
- **Performance:** the title of the opening is the LCP; the Thai font is preloaded only on `/th`.
- **Indexing:** public, with title, description, Open Graph (`th_TH`) and sitemap. No date on the page, so no Buddhist year to choose.
