# Effects (the Okis and the reactions)
Last updated: 2026-12-23 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity, specs/004-lit-demo

## The three modes
| | Anime | Simple | Paused |
|---|---|---|---|
| Okis | blink, breathe, jump when called, eyes follow the mouse | blink | still |
| Demo opening | falls, lands with a word and dust | just there | just there |
| Buttons, cards, bars | squash, lift, overshoot | still | still |
| A new label of a button (Skills, Tracker, Creators) | slides in, 220 ms | changes at once | changes at once |
| Reaction | drawing, word and gain | the gain, without movement | the gain, without movement |

- It starts Paused with "reduce motion" on in the system, Simple when saving data or on a very slow connection (where the
  browser says so), Anime otherwise. The person's choice wins, lasts until the page is reloaded and is not stored.
- The control is a small button at the bottom right corner that opens a panel (the browser's `popover`, no script needed);
  inside a demo it is in the top bar. Its radio buttons are the one source of the mode; the CSS reads them, so Paused works with JavaScript off.

- `--ease-spring` (`globals.css`) is the one spring of the answers: past the target once, by 6%, and back. `RollingNumber`
  (`src/features/demos/`, 400 ms) uses it too and is on no page yet.

## Reactions
- `src/components/ui/reaction-layer.tsx` and `src/lib/effects/`. Six kinds: `complete`, `unlock`, `save`, `next`, `undo`,
  and `land`, when a demo hits the ground (`demo-landing.tsx`), which says nothing to a screen reader.
- Drawn on a canvas that exists only while a reaction is alive. The button's own shape is erased from the drawing, so its
  text stays visible; the word and the gain never touch the button. In LIT the protected area includes the task's name, in
  the Forum the vote count.
- 24 drawings a second (`drawing-clock.ts`). At most 0.9 s each (an unlock, 1.2 s) and three in the same second; beyond that only the gain shows (WCAG 2.3.1).
- A `role="status"` region says the result in every mode.

## Tests
`src/lib/effects/*.test.ts`, `reaction-layer.test.tsx`, `tests/e2e/effects.spec.ts`, `reactions.spec.ts`,
`action-button.spec.ts`.
