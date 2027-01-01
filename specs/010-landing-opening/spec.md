# Spec 010: A stronger opening, softer reactions and the sides of the page

- **Size:** normal
- **Status:** done
- **Date:** 2026-12-23
- **System areas affected:** site, effects
- **Branch:** `feat/010-landing-opening` (on top of `feat/009-landing-flow`)

**Who decided what.** Part 1 is what the owner asked for in the chat of 2026-12-23, after seeing the preview of spec 009. Part 2, the opening:
the owner compared three options on a page to play with (a stage, a change of costume, a rain of Okis) and picked the change of costume
(2026-12-23, "me deu uma sensação de produto e ecossistema"), with the timer fixed. The other two go to other parts of the page if they fit,
one at a time, because two bands moving on the same screen were too much.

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
  Below 22rem (352 px) only the name fits. *(Replaced by spec 017, 2026-12-31.)*
- **AC-2:** "Made by @eaeniko", in the footer, is a link to the profile on X.
- **AC-3:** The footer has the copyright with the current year, which changes by itself, without a new deploy. It says what is reserved (name, logo, texts,
  drawings) and that the code is open, as ADR 0001 decided.
- **AC-4:** The Oki of "Follow along" and the one in the footer do not breathe or blink in step.
- **AC-5:** After the first screen, in the three modes, a button at the bottom right goes back to the top, and takes the focus of the keyboard there. The effects button moves to the bottom left. Neither covers what
  has the focus.
- **AC-6:** The drawings of the reactions have only round shapes, in one layer: no spikes, stars or triangles.
- **AC-7:** From 90rem (1440 px) up, the sides of the page have drawings of each app that move with the scroll. They never touch the content, never
  widen the page, and are not there on a smaller screen or for a screen reader.
- **AC-8:** In Simple and in Paused the drawings on the sides are still.
- **AC-9:** The JavaScript of the first load stays within 15 KB.

**Part 2: the opening**
- **AC-10:** The opening fills the first screen with the color of one app. It has one large Oki in the costume of that app, the main sentence with the
  part of life the app takes care of, the app's sentence, its state, a link to the demo and one to its section. Five buttons choose the app.
- **AC-11:** In Anime the opening goes to the next app by itself every 7 seconds. A line goes all around the chosen button, and closes when the app
  changes. It waits while the mouse is over the text or the links, while the focus is in the opening, under an open demo and out of the screen. Whoever
  chooses an app keeps it: no other comes in its place. A button that shows with the keyboard stops the turns, and starts them again.
- **AC-12:** In Simple and in Paused nothing changes by itself, and the whole line is there. Choosing an app works in every mode, and without JavaScript.
- **AC-13:** A screen reader reads the main sentence once, whole, and no change is announced. What belongs to the other four apps is hidden from it.

**Part 2: the rest of the page**
- **AC-14:** After the five apps, the five Okis stand together on one band of moving words, with the text about using one app or all of them, and the
  button that calls them.
- **AC-15:** The outlined words that cross the page with the scroll go between the ideas and the roadmap: never two bands on the same screen.
- **AC-16:** At the end of the page, in Anime, the Okis and their things fall and pile up on the footer. A mouse pushes and throws them, a finger makes
  them hop, and a button makes it rain again. In the other modes and without JavaScript the five Okis stand there. The code of the rain only loads when the
  end of the page is near.

## Data and privacy
None. The year comes from the clock of the visitor's own device and goes nowhere.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (static page; two fixed links).

## Errors and edge cases
- Without JavaScript the year is the one of the last build.
- A browser without scroll animations shows the drawings on the sides still.
- A slow connection: the time of the opening only starts with the script. If the code of the rain does not come, its button tries again.
- The letters of the brand arrive late: the page does not jump (CLS under 0.1), because the large pale word waits for them.
- A phone with the bars of the browser there (390 x 664, 375 x 640): the five buttons fit in the first screen, above the two corners.

## Decisions
- **Flag beside the name, not in its place.** The owner asked about a flag alone. A flag is a country and not a language (Portuguese is not only Brazil),
  and a screen reader has nothing to say about it. The rule of the project already said so, and it stays.
- **"All rights reserved" only for the brand and the content:** the code is under MIT, and the footer must not say the opposite of the license.
- **Drawn flags, not emoji:** Windows shows the letters "BR" and "US" in the place of an emoji flag.
- **Back to the top is a link (`#top`):** it works without JavaScript.
- **The timer is the animation:** the line around the button is a CSS animation, and its end is what changes the app. The two can never disagree.
- **7 seconds, and a choice ends the turns (front-end review, 2026-12-23):** 5 were not enough to read the text of an app and decide. And a person
  who chose LIT and was about to press "Try LIT" would press "Try Tracker".
- **"Learn more" in the place of "Get to know LIT":** shorter, it fits a phone beside the other link. A screen reader hears the name of the app too.
- **The buttons are radio buttons read by the CSS,** like the effects and "At your own pace": the choice works without JavaScript.
- **The Oki is client code:** the constitution asks for `"use client"` only in the smallest interactive component, and here that is the Oki, whose
  eyes and jumps answer to the person. It also keeps the policy within its limit: 7,999 characters before, 6,649 after, of 8,000.
- **The rain has its own movement code,** about a hundred lines with unit tests, and no physics library: a library would weigh more than the whole
  first load, and only round bodies are needed.
- **The three options stay as a reference** for other pages and for the apps (private page of the owner; P-075).

## Open questions
None.

## Module: front end and UX
- Contrast, focus and target sizes as in `DESIGN.md`; both corner buttons at least 44 px.
- Automatic motion of more than 5 seconds only with the pause of the effects control (WCAG 2.2.2). The opening has one of its own too.
