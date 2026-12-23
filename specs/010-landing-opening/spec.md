# Spec 010: A stronger opening, softer reactions and the sides of the page

- **Size:** normal
- **Status:** in progress
- **Date:** 2026-12-23
- **System areas affected:** site, effects
- **Branch:** `feat/010-landing-opening` (on top of `feat/009-landing-flow`)

**Who decided what.** Part 1 is what the owner asked for in the chat of 2026-12-23, after seeing the preview of spec 009. Part 2, the opening, waits:
the owner compares the options on a page to play with and picks one; no code of it before that.

## Modules applied
- [ ] Security · [ ] Privacy · [x] Front end and UX (below) · [ ] Back end · [ ] Data · [ ] Infra · [ ] Mobile · [ ] AI

## Objective
The owner likes the new sections, but the first screen is weak: nothing large pulls the eye, the right half is empty and nothing moves until the person
does. On a wide screen the sides are empty all the way down. The reactions to a click are good, but their shapes are too pointed and too heavy.

## Out of scope
- What each open demo shows: specs 004 to 006.
- The other two ways to visit Okin (P-072) and the vote (P-071).

## Acceptance criteria (testable)
**Part 1**
- **AC-1:** In the header, a line separates the pages from the language. The language has its flag beside its name, and never the flag alone.
- **AC-2:** "Made by @eaeniko", in the footer, is a link to the profile on X.
- **AC-3:** The footer has the copyright with the current year, which changes by itself, without a new deploy. It says what is reserved (name, logo, texts,
  drawings) and that the code is open, as ADR 0001 decided.
- **AC-4:** The Oki of "Follow along" and the one in the footer do not breathe or blink in step.
- **AC-5:** After the first screen, a button at the bottom right goes back to the top. The effects button moves to the bottom left. Neither covers what
  has the focus.
- **AC-6:** The drawings of the reactions have only round shapes, in one layer: no spikes, stars or triangles.
- **AC-7:** From 90rem (1440 px) up, the sides of the page have drawings of each app that move with the scroll. They never touch the content, never
  widen the page, and are not there on a smaller screen or for a screen reader.
- **AC-8:** In Simple and in Paused the drawings on the sides are still.
- **AC-9:** The JavaScript of the first load stays within 15 KB.

**Part 2 (after the owner picks)**
- The opening has one large thing to look at, moves by itself in Anime, and uses the words that cross the page (the owner likes them and wants them higher).

## Data and privacy
None. The year comes from the clock of the visitor's own device and goes nowhere.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (static page; two fixed links).

## Errors and edge cases
- Without JavaScript the year is the one of the last build.
- A browser without scroll animations always shows the button to go back to the top, and the drawings on the sides are still.

## Decisions
- **Flag beside the name, not in its place.** The owner asked about a flag alone. A flag is a country and not a language (Portuguese is not only Brazil),
  and a screen reader has nothing to say about it. The rule of the project already said so, and it stays.
- **"All rights reserved" only for the brand and the content:** the code is under MIT, and the footer must not say the opposite of the license.
- **Drawn flags, not emoji:** Windows shows the letters "BR" and "US" in the place of an emoji flag.
- **Back to the top is a link (`#top`):** it works without JavaScript.

## Open questions
- Which opening (part 2).

## Module: front end and UX
- Contrast, focus and target sizes as in `DESIGN.md`; both corner buttons at least 44 px.
- Automatic motion of more than 5 seconds only with the pause of the effects control (WCAG 2.2.2).
