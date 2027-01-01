# Spec 003: The landing gets its life back

- **Size:** normal (visual and demo logic; no data, no login, no new package)
- **Status:** done. The owner asked for this round and for the work to start (2026-12-22: "vamos a rodada de
  correcoes", "vc pode ir analisando e fazendo as coisas"), without reading this text. The choices marked "AI" wait for
  the owner's review before the merge.
- **Date:** 2026-12-22
- **System areas affected:** site, products, roadmap, effects
- **Branch:** `feat/003-landing-fidelity`

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
Spec 002 shipped one action per app on purpose and left the rest of the prototype for later (P-048). Live, the owner
found the page slow, the demos too bare and the cards without pictures, like a prototype. This round brings back the
prototype's motion and the richer Skills and Tracker, puts pictures on the cards, and frees the header for the roadmap.

## Out of scope
- LIT (minigame, boss, modes), Forum (communities, mission) and Creators (dashboard, link in bio): the next round (P-048).
- The Normal, Pixel and Soft modes; the bar with the five apps; an app reacting to another; the product pages.
- Official covers, posters and logos of real works. They need a license or the terms of a service such as TMDB.

## Acceptance criteria (testable)
**Motion**
- **AC-1:** In Anime, a demo falls onto the screen, squashes and settles in at most 0.5 s; when it lands, the word and two
  puffs of dust show in the app's color. In Simple and Paused it is just there. Closing stays immediate.
- **AC-2 (unit):** A reaction lasts at most 0.9 s (an unlock, 1.2 s) and is drawn 24 times a second (12 before).
- **AC-3:** In Anime, a pressed button squashes, a card lifts under the mouse, a progress bar overshoots and settles.
  Simple and Paused have none of the three.

**Effects control and header**
- **AC-4:** The control floats at the bottom right corner, closed: one button with the current mode. Open, it shows the
  three modes. It works with the keyboard and without JavaScript, and covers no focused element and no footer link.
- **AC-5:** The header has the logo, "Roadmap" and the other language, on one line from 320 px, and stays at the top.
  *(The language changed with spec 017, 2026-12-31.)*
- **AC-6:** Inside a demo the control stays in the demo's top bar. *(Replaced by spec 014, 2026-12-25.)*

**Roadmap page**
- **AC-7:** `/roadmap` and `/pt/roadmap` answer 200, prerendered, each in its language, with title, description, canonical,
  `hreflang` and an entry in the sitemap. The language link goes to the same page in the other language.
- **AC-8:** The page groups the entries by state and shows, for each, the app, the title and a longer text. No date, no count.
- **AC-9 (unit):** An entry without the longer text in one language fails the build.
- **AC-10:** The landing keeps a short version: only what is being done now, and a link to the page.

**Pictures**
- **AC-11:** Every course and every title of the demos has a picture, in the demo and in the showcase, served by this site.
- **AC-12:** Every picture is CC0 and listed in `ASSETS.md` with author, page and license. A unit test fails for a
  picture without its line.
- **AC-13:** On arrival the browser downloads no picture that is far below the screen. No layout shift.

**Skills**
- **AC-14:** On top, "Continue where you left off": the course in progress, its lesson, its bar and the button.
- **AC-15:** "Suggestion for today" names the started course closest to its end, other than the one above, and says why.
- **AC-16:** The goal of the week counts the lessons, and reaching it has its own reaction.
- **AC-17:** The shelf filters by platform; a second screen shows the courses as a skill tree that grows with the lessons.

**Tracker**
- **AC-18:** The diary shows the book being read, with pages, stars and "+25 pages", and what came before.
- **AC-19:** The episodes screen adds an episode and finishes a series; the profile has a Top 4 that mixes kinds; the
  year screen sums the year. The search and the shelf of spec 002 stay.

**What must not break:** every criterion of spec 002 about keyboard, contrast, axe, the security policy, nothing stored
and the weight of the scripts (15 KB on arrival, 60 KB per demo).

## Data and privacy
None. The demos still keep nothing. Pictures come from this site, never from another origin.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger. Two more static pages; no input, route handler, variable or package.

## Errors and edge cases
- A picture that does not load: the card keeps the app's color and its text.
- The control open over content: Esc or a click outside closes it.
- The demo closed while it is falling: no word is drawn.

## Decisions
- **Floating control (owner).** It reverses the 2026-12-21 correction in `DESIGN.md` ("controls stay in the header"). That
  one was about a wide bar that covered the cards on a phone; this is one small button, and the page ends with room for it.
- **CC0 photos with the title on top (AI).** The owner asked for pictures of the items. An official cover in a public MIT
  repository would be someone else's work without a license, so each title gets a photo of its theme.
- **The falling demo uses smooth motion, not two steps (AI).** Two drawings in half a second is part of what felt slow.
- **Suggestion by a simple rule, not AI,** and the page does not call it AI.

## Open questions
- Official covers through a service such as TMDB: only if the owner wants to follow its terms.
- P-048: which of LIT, Forum and Creators comes next.
