# Products (the five apps and their demos)
Last updated: 2026-12-31 · Specs that changed this area: specs/002-landing, specs/003-landing-fidelity, specs/004-lit-demo, specs/014-demo-bar,
specs/015-lit-layout, specs/016-thai-landing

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
- A demo's code is downloaded when it opens, with the effects in the same file: each `<app>-demo.tsx` also exports `ReactionLayer` and
  `DemoLanding`. A separate `import()` for them would bring a second copy of the engine (`weight.spec.ts` counts it). Its rules are pure functions in `<app>-state.ts`. Nothing is saved: closing
  starts over. People and numbers are invented; real titles appear only by name.
- The bar of a demo is one line: the Oki, the name with "Demo: nothing is saved" under it, and Close. It stays; the effects button, first line of
  the content, leaves with the scroll. LIT has a frame of its own instead (below).
- The dialog of a demo and the still showcase say their own language to a screen reader (`lang`), whatever the language of the page. On `/th` both are in
  English, and a sentence in Thai beside each "Try" button says so (`demoNote`).
- While the code downloads the screen says so; after 15 seconds without it, an error with "Try again".
- The Tracker types its three examples once and rests on the last one; the person's first action stops it.
- **Skills:** the course in progress, a suggestion (the started course with fewest lessons left, a rule and not AI), the goal
  of the week, a shelf with a filter, and the skill tree. **Tracker:** search, diary, episodes, profile and year.
- **Pictures:** each course and title has a CC0 photo of its theme, in `covers/`, listed in `ASSETS.md`; a unit test fails
  without the line. Plain `<img>`: `next/image` writes `style` attributes, which the site's policy blocks.
- The showcase draws the same data the demo starts with.
- **The frame of LIT** (`demo-strip.tsx`, `demo-panel.tsx`, `create-menu.tsx`, `demo-tabs.tsx` with `look="app"`, `src/app/demo-frame.css`), made to be
  shared with the Forum: the strip of the site (a notice and Close), the header of the app, the navigation and the panels.
  - The layout follows the width of the app (`@container app`), not of the window. So "See it on a phone", from 64rem, is the same demo inside a shape of
    390 px, with its state kept.
  - A panel is a native `<dialog>` inside the dialog of the demo, and has a reaction layer of its own: Esc closes the panel first and then the demo. The
    focus goes back to what opened it or, if that is gone, to the title of the screen. Over the keyboard of an iPhone the panel goes up (`use-keyboard-lift.ts`).
  - The first Esc clears a search that is on, wherever the focus is. Each screen starts at its top.
- **LIT** has three screens, and the rest opens from the header. The showcase draws the same Today, from the same starting state.
  - **Today:** the tasks in groups (To do, Tomorrow, Done), a search, and the quest of the week. A tap on a task edits it: when, reminder, repeat, up to five
    subtasks and the attribute, which the words choose until the person does. A task of tomorrow counts for nothing today. Subtasks give no XP and do not
    finish the task.
  - **Notes:** up to 280 characters each, in one folder or in none (up to 12 folders), with a search. A note can be archived or become a task. No XP.
  - **Assistant:** marked "Planned". Three ready phrases, answered by fixed rules (`assistant-replies.ts`), not by AI. The place to write is a drawing, not a
    field.
  - **Bell:** the open tasks of today that have a reminder. The demo sends no notifications and never reads the clock: today is Friday.
  - **Profile** (a tap on the level): the level, the week, the energy, the attributes, the free days, the mode, the effects, and the way to the
    **Achievements**: five badges with a rarity by difficulty, counted from the state, so undoing the action takes one back.
  - **Mode:** Relaxed and Challenge. Down applies at once; up is only marked for the next season.
  - **A day counts for the streak** when every task is finished, or with a rest. Only the rest is spent. On a **free day** (up to two,
    Saturday and Sunday at the start, only in Challenge) one task is enough, and none keeps the streak as it was. The rules are in
    `lit-mode.ts`, `lit-progress.ts` and `lit-state.ts`; those of the notes, in `lit-notes.ts`.
  - What is typed stays in memory and shows as text, never as HTML. The fields turn off the spelling check, which some browsers do online.
- The LIT guess is a list of word beginnings (`src/features/demos/lit/`), not AI, and is never called AI.

## Tests
`src/features/products/`, `src/features/demos/**/*.test.*`, `tests/e2e/demos.spec.ts`, `demo-bar.spec.ts`, `demo-loops.spec.ts`,
`demo-frame.spec.ts`, `demo-panel.spec.ts`, `demo-privacy.spec.ts`, `lit-*.spec.ts` (layout, computer, panel of a task, notes, profile, large text, axe),
`weight.spec.ts` (our JavaScript: up to 15 KB on arrival, 60 KB per demo).
