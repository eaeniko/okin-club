# Products (the five apps and their demos)
Last updated: 2026-12-25 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity, specs/004-lit-demo, specs/014-demo-bar

## What it does
Shows the five Okin apps, in this order: Skills, LIT, Tracker, Forum, Creators. Each has a sentence, who it is for, its
state, a still showcase and a demo that opens over the whole screen.

## Rules
- The apps come from `content/products.json`, checked by `src/features/products/schemas.ts` in the build: the five, in
  order, each text in both languages. States: `available`, `in-development`, `planned`. The app's own address (`href`) is
  accepted only when the state is `available`.
- The order and the names live in `src/lib/app-ids.ts`.
- **Demos** (`src/features/demos/`): the address opens them (`#try-lit`). Opened by a click, closing goes back in the
  history; opened by a shared address, closing cleans the address and Back leaves the site.
  Next.js writes the old address back while the page wakes up: `demo-address.ts` listens from the first instant and puts the demo back.
- A demo's code is downloaded when it opens. Its rules are pure functions in `<app>-state.ts`. Nothing is saved: closing
  starts over. People and numbers are invented; real titles appear only by name.
- The bar of a demo is one line: the Oki, the name with "Demo: nothing is saved" under it, and Close. It stays; the effects button, first line of
  the content, leaves with the scroll.
- While the code downloads the screen says so; after 15 seconds without it, an error with "Try again".
- The Tracker types its three examples once and rests on the last one; the person's first action stops it.
- **Skills:** the course in progress, a suggestion (the started course with fewest lessons left, a rule and not AI), the goal
  of the week, a shelf with a filter, and the skill tree. **Tracker:** search, diary, episodes, profile and year.
- **Pictures:** each course and title has a CC0 photo of its theme, in `covers/`, listed in `ASSETS.md`; a unit test fails
  without the line. Plain `<img>`: `next/image` writes `style` attributes, which the site's policy blocks.
- The showcase draws the same data the demo starts with.
- **LIT** has a header (level, energy, streak, rests, mode) over four tabs (`DemoTabs`); the showcase draws the same header.
  - **Today:** the tasks, each with a button that opens the four attributes; the quest of the week; the assistant, marked "Planned",
    a ready example with no AI.
  - **Hero:** the Oki's line, the week, the energy, the attributes, and the rest of today. The demo never reads the clock: today is Friday.
  - **Achievements:** five, counted from the state, so undoing the action takes one back.
  - **Mode:** Relaxed and Challenge. Down applies at once; up is only marked for the next season.
  - **A day counts for the streak** when every task is finished, or with a rest. Only the rest is spent. On a **free day** (up to two,
    Saturday and Sunday at the start, only in Challenge) one task is enough, and none keeps the streak as it was. The rules are in
    `lit-mode.ts`, `lit-progress.ts` and `lit-state.ts`.
- The LIT guess is a list of word beginnings (`src/features/demos/lit/`), not AI, and is never called AI.

## Tests
`src/features/products/`, `src/features/demos/**/*.test.*`, `tests/e2e/demos.spec.ts`, `demo-bar.spec.ts`, `demo-loops.spec.ts`,
`weight.spec.ts` (our JavaScript: up to 15 KB on arrival, 60 KB per demo).
