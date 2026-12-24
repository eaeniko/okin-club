# Spec 011: Reactions with a brush, finer drawings, and a rain that waits

- **Size:** normal
- **Status:** done (approved by the owner on 2026-12-24)
- **Date:** 2026-12-24
- **System areas affected:** effects, site
- **Branch:** `feat/011-landing-refinement`

**Who decided what.** The owner compared drawings and reactions on a private page, in four rounds (2026-12-24), and picked: the drawings with
volume, on a phone too; the style "Mistura" (the stroke of a brush, with the smoke and the white flash of an impact) for every reaction, "next
step" included; and a rain that waits for the end of the scroll. What is marked **(proposal)** was not on that page: it is approved with this spec.

## Modules applied
- [ ] Security · [ ] Privacy · [x] Front end and UX (below) · [ ] Back end · [ ] Data · [ ] Infra · [ ] Mobile · [ ] AI

## Objective
Every reaction to a click is the same cloud, so finishing a book feels like adding a task (P-077). The drawings on the sides look childish, and nobody
sees them on a phone or on a laptop. The rain at the end of the page starts before the person gets there, so most people miss it.

## Out of scope
- The details of each demo (specs 004 to 006) and the other two ways to visit Okin (P-072).
- More than one style on the site, or a choice of style per person (P-040). The brush alone and the rounder impact stay as references there.
- The picture of a shared link, which WhatsApp crops in its small preview (P-078).

## Acceptance criteria (testable)
**Part 1: the reactions, in Anime**
- **AC-1:** The reaction says how big the thing was:

  | Size | When (today's kind) | What is drawn | Word |
  |---|---|---|---|
  | Small | something is added or saved (`save`); a vote against, in the Forum | a line painted under the control, a few drops, one puff | none |
  | Good | something is done (`complete`) | one stroke around the control, drops, smoke, white flash | yes |
  | Big | a level, a prize, a book finished (`unlock`) | a wide stroke behind, one around, a lot of smoke, the things of the app in the air, white flash | yes, larger |
  | Next step | `next` | a wide stroke to the right, the dust of the start stays behind | yes |
  | Undo | something is taken back (`undo`), a vote too | the stroke goes back, in gray, and the paint runs down | yes, muted |
  | Landing | a demo hits the ground (`land`) **(proposal)** | the dust of today, with the new smoke | yes, as today |

- **AC-2:** No shape of a reaction is a copy of the outline of the control.
- **AC-3:** The control takes part: it squashes when pressed, then leans with the stroke (in "next step" it also runs to the right), and a spring
  brings it back to the same place. Its text can be read the whole time, and it can be pressed again at any moment.
- **AC-4:** The white flash happens once per reaction, for at most 0.15 s, only in "good" and "big". There are never more than three reactions in the same
  second, as today (WCAG 2.3.1).
- **AC-5:** It lasts at most 0.65 s (small), 1 s (good), 1.45 s (big), 0.9 s (undo, next step, landing). Nothing fades: shapes leave by getting smaller or
  thinner.
- **AC-6:** In "big", the two things of that app fly. They are files of this site, asked for only in Anime and with a demo open. If they do not arrive,
  the reaction happens without them. The security policy does not change.
- **AC-7:** The drawing never covers the protected area of the control (its text, the name of the task, the count of votes) and never makes the
  page wider. This holds for the real controls: a small checkbox, a round button and a row as wide as a phone.
- **AC-8:** In Simple and in Paused only the gain shows, without movement. What a screen reader hears does not change in any mode.

**Part 2: the drawings**
- **AC-9:** Ten new drawings, two per app: open book and pencil; potion and shield; popcorn and film reel; two speech bubbles and a letter;
  microphone and camera. Each one has light, middle and dark tones of the one color of its app. The same ten are in the opening, on the sides, in the
  rain and in the "big" reaction, from one source.
- **AC-10:** Below 90rem (1440 px), the two things of an app stand on the top edge of its window. They never cover a text or a control, from 320 px up.
  Where the two do not fit, only the first one is there. From 90rem up they are on the sides, as today, and not on the window.
- **AC-11:** In Anime they fall into place with the scroll and land with a squash. In Simple and in Paused, and in a browser without scroll
  animations, they just stand there.
- **AC-12:** They are decoration: hidden from a screen reader and never in the way of a click.

**Part 3: the rain, in Anime**
- **AC-13:** At the end of the page the five Okis stand on the floor and wait. The things only fall when the floor is on the screen and the page has been
  still for a quarter of a second. Scrolling part of the way starts nothing.
- **AC-14:** When it starts, the Okis that were standing are the ones that hop: none disappears or changes place.
- **AC-15:** "Make it rain again" does not wait, and works before the first rain too.
- **AC-16:** The other modes, and the page without JavaScript, are as in spec 010: the five Okis stand there.

**All parts**
- **AC-17:** Our JavaScript stays within 15 KB in the first load and 60 KB per demo. The compressed page stays within 45 KB (34 KB today). CLS under 0.1.

## Data and privacy
None.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (static page; drawings and motion; no input, no new address outside the site, same security policy).

## Errors and edge cases
- A second click on the same control: the new reaction takes the place of the old one, and the control does not get stuck squashed or leaning.
- A press that ends outside the control: it goes back to its shape, with no reaction.
- The control leaves the page while it reacts (a task that goes to another list): the drawing ends in its last place, as today.
- The page scrolls during a reaction: the drawing follows the control.
- A screen lower than the place of the rain (a phone on its side, a large zoom): the floor on the screen is enough.
- Someone changes the mode in the middle of a reaction or of the rain: it stops at once, as today.

## Decisions
- **Approaches compared (owner, on the private page).** (a) Bubbles, round shapes only: weak. (b) Smoke, with a wave that opens from the outline of the
  button: strong, but the copies of the button did not look like anime. (c) Impact, a crooked burst that breaks into splinters, closest to sakuga-vfx: good because of the
  smoke, too pointed. (d) Brush: the favorite. (e) Brush with the smoke and the flash of the impact: **chosen**, with no burst.
- **Ours, not a copy.** sakuga-vfx (MIT) was studied for the timing: squash, hit, hold, what is left in the air. No code and no drawing came from it.
- **Drawings with volume, not an outline or a giant one (owner):** they hold up both at 50 px and at 250 px.
- **Longer than the rule of spec 003** (0.9 s, and 1.2 s for an unlock): the hit is over in 0.15 s, and only what is left in the air takes longer. These
  are the times the owner saw and approved.
- **The light tone of two drawings is white, not the color of the app:** the open book and the popcorn, as on the page the owner approved (AC-9 holds for the other eight).
- **24 drawings a second, as today.** The private page draws as fast as the screen does. If the preview looks less smooth than that page, the owner
  decides there.
- **The Okis wait in place of an empty floor:** whoever stops halfway sees something complete, and the start becomes a surprise for them too.
- **Changes to `DESIGN.md`, in the same pull request:** the tones of an app's color inside a drawing; smoke, strokes and drops with two tones and a
  dark line, in the place of "one layer, flat"; the thin ends of a stroke are allowed, a star or a spike is still not; the times of AC-5; the drawings on the window
  below 90rem. Learned corrections: the first shape of a reaction is never the outline of the button; what happens once waits until the person
  can see all of it.

- **On the real controls (private page, fifth round; approved by the owner on 2026-12-24).** Tried on "Add", tasks with one, two and four lines, the
  chip, the votes, "Mark as helpful" and a demo that lands, at 320, 390 and 1280 px. What it added: the control grows at most 21 px on each side and an edge leans at
  most 10 px; "next step" runs at most half of the free space on its right; a control with no background of its own (a task, the votes) does not turn white,
  the first drawings of its stroke do; the controls are erased from the drawing last, in the shape they have at that moment, so not even the word covers them; the label
  of the gain comes and goes by its size; the dust of a landing is nine lumps of very different sizes in each corner, up to 1.7 times larger on a wide screen.
- **The text of the "Try" button never breaks because of the things on the window:** where they do not fit beside it, they stand in a free strip above
  the window. A button in two lines would cost more than a little height.
- **The side shift at the start of their fall changes with the width:** none on a phone, 18 px from 768 px, the other way from 1024 px, where the window
  comes from the side too. The page must never get wider.
- **In the rain, the size of an Oki follows the width of the screen** (at most 16.5% of it), so that the five stand side by side from 320 px up. An Oki on
  its way up weighs more, so that what falls does not stop its hop. The tap of a finger is never a drag: the browser may move the click to the
  middle of what was touched, and the hop would be lost.

## Not proven yet
- A real phone, above all a slow one, and a screen reader (P-036).

## Open questions
None. Approving this spec also approves the item marked "proposal".

## Module: front end and UX
- **Device:** a phone first. Checked at 320, 360, 390, 768, 1024, 1280 and 1440 px, and with 200% zoom.
- **States:** loading, empty and error do not apply: nothing here waits for data. The two things that load late (the rain, the things that fly) have what
  is seen without them in AC-6 and AC-16.
- **Accessibility:** no new control. Motion only as an answer to the person, except the rain, which has its pause in the effects control (WCAG 2.2.2). Axe on the
  pages touched, in both languages.
- **Performance:** the drawings are SVG in the HTML, each one written once and reused. The code of the reactions comes with a demo, never in the first load.
