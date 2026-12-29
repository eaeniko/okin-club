# Effects (the Okis and the reactions)
Last updated: 2026-12-29 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity, specs/004-lit-demo,
specs/009-landing-flow, specs/010-landing-opening, specs/011-landing-refinement, specs/014-demo-bar, specs/015-lit-layout

## The three modes
| | Anime | Simple | Paused |
|---|---|---|---|
| Okis | blink, breathe, jump when called, eyes follow the mouse, or the scroll on a touch screen | blink | still |
| Opening | the next app every 7 s, with a line around its button; the Oki changes and jumps | changes when chosen | changes when chosen |
| The Okis together | the band runs, the Okis hop in turns | still | still |
| End of the page | the five Okis stand and wait; with the floor on the screen and the page still, their things fall and pile up; the mouse pushes and throws, a finger makes them hop | the five Okis stand | the five Okis stand |
| Sections of the landing | arrive with the scroll | in place | in place |
| The things on the window of an app | fall into place with the scroll, with a squash | in place | in place |
| The bad day of "At your own pace" | the umbrella opens, the bolt falls, the life goes down | changes at once | changes at once |
| The Oki at the foot of the menu of LIT, on a computer | blinks, breathes, one short jump when a task is done | blinks | still |
| Demo opening | falls, lands with a word and dust | just there | just there |
| Buttons, cards, bars | squash, lift, overshoot | still | still |
| A new label of a button (Skills, Tracker, Creators, LIT) | slides in, 220 ms | changes at once | changes at once |
| Reaction | the drawing, the control that moves, the word and the gain | the gain, without movement | the gain, without movement |

- It starts Paused with "reduce motion" on in the system, Simple when saving data or on a very slow connection (where the
  browser says so), Anime otherwise. The person's choice wins, lasts until the page is reloaded and is not stored.
- The control is a small button at the bottom left corner that opens a panel (the browser's `popover`, no script needed);
  inside a demo the same button (`effects-button.tsx`) is the first line of the content, and its panel opens under it by CSS and closes with the scroll (`position-area`; a browser
  without it shows the panel near the top, at the right). In LIT there is no button: the same three choices are a page of the profile. Its radio buttons are the one source of the mode; the CSS reads them, so Paused works with JavaScript off.

- **Motion by the scroll** (`src/app/scroll-motion.css`): CSS only, with `animation-timeline: view()`, so it weighs nothing in
  JavaScript, works with it off and answers to a finger the same way. The scroll is the clock: it stops when the finger stops.
  - Browsers without it (Safari before 26, Firefox before 159) show the page still and complete.
  - Write `animation-timing-function` and `animation-fill-mode` in full: the build turns `animation: linear both` into `none`.
  - Use `translate`, `rotate` and `scale`: `transform` belongs to the card that lifts under the mouse.
  - What moves has `overflow-anchor: none`: without it, Firefox scrolls the page by itself to follow a part that moves.
- **The eyes** follow the mouse through `follow-mouse.ts` (the opening and the Okis together), which also gives `--look-x` and `--look-y`, from -1 to 1: the
  things around the large Oki move with them.
- `--ease-spring` (`globals.css`) is the one spring of the answers: past the target once, by 6%, and back. `RollingNumber`
  (`src/features/demos/`, 400 ms) uses it too, in the header of LIT.

## Reactions
Six kinds: `save`, `complete`, `unlock`, `next`, `undo`, and `land`, when a demo hits the ground (`demo-landing.tsx`), which says nothing
to a screen reader. If the browser is so busy that the demo is already on the ground, `land` is not drawn. What each kind looks like is in
`DESIGN.md`, "Motion".

- **Who does what.** `src/components/ui/reaction-layer.tsx` gives a demo the function that reacts, and has the canvas. In `src/lib/effects/`:

  | File | What it does |
  |---|---|
  | `reaction-kinds.ts` | the kinds, how long each lives, the words |
  | `reaction-engine.ts` | the reactions that are alive, and each drawing of them |
  | `drawing-clock.ts`, `reaction-rate.ts` | 24 drawings a second; three reactions in the same second |
  | `draw-shapes.ts` | which shapes each kind uses; erases the control |
  | `draw-brush.ts`, `draw-wide-stroke.ts`, `draw-drops.ts`, `draw-smoke.ts`, `draw-dust.ts`, `draw-things.ts` | the strokes, the drops, the smoke, the dust, the things of the app |
  | `draw-label.ts`, `reaction-layout.ts` | the word and the gain; where they go |
  | `control-motion.ts` | how the control moves, and its white flash |
  | `reaction-tones.ts` | the tones, made from the color of the app |

- **The control moves** by animations of the browser (`element.animate`), not by styles, which belong to React and the security policy. It
  leans, grows and comes back in 0.62 s; in `next` it also runs to the right, at most 22 px and never more than half of the free space there. A
  second click on it cancels the first reaction and its movement. While that spring runs, a new press shows no squash until it is let go; the
  click works.
- **The white flash** is a background and a text color for 90 ms in `complete` and 150 ms in `unlock`. The other kinds have none. A control with no
  background of its own (a task, the votes), or that is white already (a product button with the mouse on it), does not get it: the first
  drawings of its stroke are white instead.
- **The text stays clear.** The canvas is over the page, so the shape the control has at that moment is erased from each drawing, last of all:
  the word may pass over the control as it lands, and does not cover it. The control moves with every frame of the screen, and so between two
  drawings the paint it reaches is erased too. With the keyboard, the ring of the
  focus is erased with it (6 px around the control). Safari moves the control even while the code of one frame runs, so its place is read
  again right before the erase. In LIT the protected area includes the task's name, in the Forum the vote count.
- **The things that fly** in `unlock` are the two drawings of the app, as files (`public/drawings/`, `site.md`). They are asked for when a demo is open in
  Anime, and never in the other modes. A reaction does not wait for them: one that did not arrive is left out, and the rest is drawn.
  Each one is copied once to a small canvas when it arrives: drawing the SVG again nine times took 8 ms more per drawing, with the CPU 6 times slower.
- The canvas has no size, and so no memory, while nothing reacts. With three reactions in the same second, the next one shows only its
  gain (WCAG 2.3.1), as Simple and Paused always do (`still-gain.tsx`).
- **Panels.** A panel covers the layer of the demo, so it has one of its own. An action that closes its panel (Add, Save, Keep) reacts on the row it changed, once
  the panel is gone (`use-row-reaction.ts`).
- In LIT, an action that earns an achievement reacts with `unlock` and the name of the achievement, whatever its own kind (`use-lit-act.ts`).
- A `role="status"` region says the result in every mode.

## Tests
`src/lib/effects/*.test.ts`, `reaction-layer.test.tsx`, `tests/e2e/effects.spec.ts`, `reactions.spec.ts`,
`reaction-controls.spec.ts`, `action-button.spec.ts`, `scroll-motion.spec.ts`, `opening.spec.ts`, `okis-together.spec.ts`,
`rain-start.spec.ts`, `window-objects.spec.ts`, `demo-bar.spec.ts`; `falling-bodies.test.ts`, `rain-motion.test.tsx`.
