# Spec 009: The landing stops being made of boxes

- **Size:** normal
- **Status:** in progress
- **Date:** 2026-12-23
- **System areas affected:** site, effects, roadmap, news
- **Branch:** `feat/009-landing-flow`

**Who decided what.** The owner picked this direction ("B, take the boxes away") out of three in the chat of 2026-12-23 and asked for it to be
built. The drawing of each section is the AI's: the owner has not read this file and judges the result in the preview, before the merge.

## Modules applied
- [ ] Security · [ ] Privacy · [x] Front end and UX (below) · [ ] Back end · [ ] Data · [ ] Infra · [ ] Mobile · [ ] AI

## Objective
The owner wants to show the site to people, and today everything after the apps looks the same: 27 cards in 7 screens on a computer, 12 on a
phone, and only the Okis move by themselves. The page should move as a whole, on a phone too, and each section should have a drawing of its own.

## Out of scope
- The five cards of the opening and the five app sections keep their shape (owner: "they are good"); they only get motion.
- The other two directions (a day with the Oki; a 3D world): playable pages outside this repository.
- The vote with a count (P-071), the waitlist and anything with email.
- The roadmap page: only the preview on the landing changes.

## Acceptance criteria (testable)
- **AC-1:** After the apps, the order is: Gamification without pressure, At your own pace, Ideas on the way, Roadmap, News, Follow along. "At
  your own pace" comes right after the principles because it is one of them put to work.
- **AC-2:** No section after the apps is made of cards: none has an element with the card background.
- **AC-3:** "At your own pace" shows the same bad day in both paces. In Relaxed an umbrella is open and the life stays at 100; in Challenge there is
  no umbrella and the life goes to 80. It works without JavaScript, and a screen reader hears the texts and not the picture.
- **AC-4:** Each idea has its own link, which opens X with a post already written: the name of the idea, `@okinclub` and `@eaeniko`. The site sends and
  keeps nothing.
- **AC-5:** The button that did nothing ("Coming soon") is gone. In its place, "Follow along" has two links: `@okinclub` on X and the Discord.
- **AC-6:** In Anime, the titles, the pictures of the apps, the principles, the trail of ideas and the Okis of the roadmap move with the
  scroll, on a phone and on a computer, with no script.
- **AC-7:** In Simple and in Paused nothing moves with the scroll, and every text and picture is in its final place.
- **AC-8:** On a touch screen the eyes of the Okis follow the page as it scrolls; with a mouse they follow the mouse, as today.
- **AC-9:** At no point of the scroll does the page get wider than the screen, from 195 px up.
- **AC-10:** The JavaScript of the first load stays within 15 KB (spec 002, AC-27).

## Data and privacy
None. A link to X takes the person there only when they tap it; nothing of X loads on our page.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (static page; the only new thing is a link whose text is ours and is encoded).

## Errors and edge cases
- A browser without scroll animations (Safari before 26, Firefox before 159) shows everything still and in place.
- A browser without `:has()` shows both paces, as today, and the picture of Relaxed.
- Very narrow screens (195 px): the trail of ideas is vertical and the picture of the bad day shrinks.

## Decisions
- **Scroll motion in CSS only** (`animation-timeline: view()`): no library, nothing added to the 15 KB, and it stops when the finger stops. Discarded: a
  motion library (weight) and a script that listens to the scroll (it competes with the scroll itself on a cheap phone).
- **Movement never changes the opacity of a text**, so the contrast holds halfway through.
- **The width of the screen comes from a container, not from `100vw`:** the bar of the scroll takes about 15 px on Windows, and the page
  would be wider than the screen (found in the review; the headless browser hides the bar, so `scrollbar.spec.ts` turns it on).
- **`translate`, `rotate` and `scale` instead of `transform`:** the card that lifts under the mouse already uses `transform`.
- **X instead of Discord for the ideas** (owner). A form without email was discarded for now: it also needs somewhere to keep the answers.

## Open questions
- Does `@okinclub` on X exist and belong to the owner? To confirm before the merge.

## Module: front end and UX
- Contrast, focus and target sizes as in `DESIGN.md`; links at least 44 px high.
- At most 40 stops with the Tab key on the landing (existing test).
- The pictures are decorative (`aria-hidden`); everything they say is in the text beside them.
