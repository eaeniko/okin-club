# Effects (the Okis and the reactions)
Last updated: 2026-12-22 · Specs that changed this area: specs/002-landing

## The three modes
| | Anime | Simple | Paused |
|---|---|---|---|
| Okis | blink, breathe, jump when called, eyes follow the mouse | blink | still |
| Reaction | drawing, word and gain | the gain, without movement | the gain, without movement |

- It starts Paused with "reduce motion" on in the system, Simple when saving data or on a very slow connection (where the
  browser says so), Anime otherwise. The person's choice wins, lasts until the page is reloaded and is not stored.
- The header's radio buttons are the one source of the mode; the CSS reads them, so Paused works with JavaScript off.

## Reactions
- `src/components/ui/reaction-layer.tsx` and `src/lib/effects/`. Five kinds: `complete`, `unlock`, `save`, `next`, `undo`.
- Drawn on a canvas that exists only while a reaction is alive. The button's own shape is erased from the drawing, so its
  text stays visible; the word and the gain never touch the button. In LIT the protected area includes the task's name, in
  the Forum the vote count.
- At most 1.5 s each and three in the same second; beyond that only the gain shows (WCAG 2.3.1).
- A `role="status"` region says the result in every mode.

## Tests
`src/lib/effects/*.test.ts`, `reaction-layer.test.tsx`, `tests/e2e/effects.spec.ts`, `reactions.spec.ts`.
