# Effects (the Okis and the reactions)
Last updated: 2026-12-23 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity, specs/004-lit-demo,
specs/009-landing-flow, specs/010-landing-opening

## The three modes
| | Anime | Simple | Paused |
|---|---|---|---|
| Okis | blink, breathe, jump when called, eyes follow the mouse, or the scroll on a touch screen | blink | still |
| Opening | the next app every 7 s, with a line around its button; the Oki changes and jumps | changes when chosen | changes when chosen |
| The Okis together | the band runs, the Okis hop in turns | still | still |
| End of the page | the Okis and their things fall and pile up; the mouse pushes and throws, a finger makes them hop | the five Okis stand | the five Okis stand |
| Sections of the landing | arrive with the scroll | in place | in place |
| The bad day of "At your own pace" | the umbrella opens, the bolt falls, the life goes down | changes at once | changes at once |
| Demo opening | falls, lands with a word and dust | just there | just there |
| Buttons, cards, bars | squash, lift, overshoot | still | still |
| A new label of a button (Skills, Tracker, Creators) | slides in, 220 ms | changes at once | changes at once |
| Reaction | drawing, word and gain | the gain, without movement | the gain, without movement |

- It starts Paused with "reduce motion" on in the system, Simple when saving data or on a very slow connection (where the
  browser says so), Anime otherwise. The person's choice wins, lasts until the page is reloaded and is not stored.
- The control is a small button at the bottom left corner that opens a panel (the browser's `popover`, no script needed);
  inside a demo it is in the top bar. Its radio buttons are the one source of the mode; the CSS reads them, so Paused works with JavaScript off.

- **Motion by the scroll** (`src/app/scroll-motion.css`): CSS only, with `animation-timeline: view()`, so it weighs nothing in
  JavaScript, works with it off and answers to a finger the same way. The scroll is the clock: it stops when the finger stops.
  - Browsers without it (Safari before 26, Firefox before 159) show the page still and complete.
  - Write `animation-timing-function` and `animation-fill-mode` in full: the build turns `animation: linear both` into `none`.
  - Use `translate`, `rotate` and `scale`: `transform` belongs to the card that lifts under the mouse.
  - What moves has `overflow-anchor: none`: without it, Firefox scrolls the page by itself to follow a part that moves.
- **The eyes** follow the mouse through `follow-mouse.ts` (the opening and the Okis together), which also gives `--look-x` and `--look-y`, from -1 to 1: the
  things around the large Oki move with them.
- `--ease-spring` (`globals.css`) is the one spring of the answers: past the target once, by 6%, and back. `RollingNumber`
  (`src/features/demos/`, 400 ms) uses it too and is on no page yet.

## Reactions
- `src/components/ui/reaction-layer.tsx` and `src/lib/effects/`. Six kinds: `complete`, `unlock`, `save`, `next`, `undo`,
  and `land`, when a demo hits the ground (`demo-landing.tsx`), which says nothing to a screen reader. If the browser is so busy that the demo is already on the ground, there is no word.
- Drawn on a canvas that exists only while a reaction is alive. The button's own shape is erased from the drawing, so its
  text stays visible; the word and the gain never touch the button. In LIT the protected area includes the task's name, in
  the Forum the vote count.
- Round shapes only, in one layer (`draw-burst.ts`, `draw-shapes.ts`): a cloud made of circles, rings, drops, bubbles, round tails.
- 24 drawings a second (`drawing-clock.ts`). At most 0.9 s each (an unlock, 1.2 s) and three in the same second; beyond that only the gain shows (WCAG 2.3.1).
- A `role="status"` region says the result in every mode.

## Tests
`src/lib/effects/*.test.ts`, `reaction-layer.test.tsx`, `tests/e2e/effects.spec.ts`, `reactions.spec.ts`,
`action-button.spec.ts`, `scroll-motion.spec.ts`, `opening.spec.ts`, `okis-together.spec.ts`; `falling-bodies.test.ts`.
