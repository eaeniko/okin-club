# Plan 004: A fuller LIT demo, the demo tabs and "at your own pace"

- **Spec:** `specs/004-lit-demo/spec.md` (approved on 2026-12-22); texts in `texts.md`
- **Branch:** `feat/004-lit-demo`
- **Order:** tasks 1 to 3 are the **shared base**. When they are committed, the branches of specs 005 and 006 start from
  here. Tasks 4 to 9 are LIT only.
- **Read before any task:** `DESIGN.md` (Motion, tokens), `docs/system/effects.md`, `src/app/motion.css`,
  `src/features/demos/choice-buttons.tsx`, `action-button.tsx`, `progress-bar.tsx`, `src/components/ui/effects-control.tsx`.

Rules for every task: the test first, seen failing for the right reason; names cite the AC ("AC-1: ..."); no `style`
attribute in server HTML; motion only in Anime, through `src/app/motion.css`; files up to 300 lines, `.tsx` functions up to
100. End with `sh scripts/run-scripts.sh lint format:check typecheck test`, then one commit, staging files by name (never
`git add -A`; never `.env.example`, which the sandbox masks). Commits show only the owner: no `Co-Authored-By`.

## Shared base

### Task 1: the demo tab bar (AC-1, AC-2, AC-4, AC-3 in part)
- **Files:** new `src/features/demos/demo-tabs.tsx`, `demo-tabs.test.tsx`.
- **Interface:** `DemoTabs<Tab extends string>({ label, tabs, names, chosen, onChoose, children })`: `tabs` is the ordered
  list of ids, `names` maps id to text, `chosen` and `onChoose` are the caller's (controlled), `children` is the chosen
  tab's content, inside the one `tabpanel`. State lives in the caller, so a tab change loses nothing (AC-4).
- [x] Tests: roles, names and ids tied (`aria-controls`, `aria-labelledby`, from `useId`); one tab in the Tab order;
  Left/Right wrap and choose; Home/End; a click chooses; other keys, and arrows with Ctrl, Alt or Meta, are left to the
  browser; focus follows the choice; a small caller with a counter keeps its number across tabs.
- [x] Code: the look of `ChoiceButtons` (pill, 44 px, `flex-wrap`, `forced-selected`), chosen by `aria-selected`. The panel
  is focusable (`tabIndex={0}`) so the keyboard reaches a tab with no button in it.
- [x] Commit: `feat(demos): shared tab bar for the demos`

### Task 2: shared motion (AC-19, AC-20, AC-21)
- **Files:** new `src/features/demos/rolling-number.tsx` + test; `src/app/globals.css` (`--ease-spring` in `@theme`),
  `src/app/motion.css`, `src/features/demos/action-button.tsx` + a test for it.
- [x] Tests: `RollingNumber({ value })` gives a screen reader one text with the whole number (`sr-only`), the drawn digits are
  `aria-hidden`; from 9 to 10 the new digit appears; a negative or fractional value is shown as plain text. `ActionButton`:
  one accessible name before and after the label changes; no change of label, no new element.
- [x] Code: each digit is a column of 0 to 9 moved by `data-digit` rules in `motion.css` (no `style`), `tabular-nums`, 400 ms with
  `ease-spring`. The label slides in with a keyed `<span>`. Simple and Paused already stop every transition.
- [x] `--ease-spring`: a `linear()` curve of a spring that passes the target once (about 6%) and settles.
- [x] Commit: `feat(demos): rolling numbers and a spring for the answers`

### Task 3: "At your own pace" on the landing (AC-16, AC-17, AC-18)
- **Files:** new `src/app/[lang]/_components/own-pace.tsx` + test; `page.tsx` (between the apps and `Ideas`),
  `dictionaries/en.json` and `pt.json` (`ownPace`), `motion.css` or `globals.css` for the rule that shows the chosen card;
  `tests/e2e/content.spec.ts` and `accessibility.spec.ts` as needed.
- [x] Tests: a server component with a `fieldset`, two radios (`autoComplete="off"`, Relaxed checked), both cards in the HTML;
  no "available", date or number of users in either language; the link goes to `#try-lit`. End to end: with JavaScript off,
  choosing Challenge shows its card and hides the other from everybody (`display: none`); arrow keys switch.
- [x] Code: no `"use client"`. CSS `:has(.pace-challenge:checked)` on the section shows one card.
- [x] `pnpm build`, then the end-to-end files above and `weight.spec.ts` (15 KB on arrival) in Chromium.
- [x] Commit: `feat(site): "at your own pace" on the landing`

**Base ready:** the branches `feat/005-forum-demo` and `feat/006-creators-demo` start from this commit.

## LIT

### Task 4: state (AC-7, AC-10, AC-11, AC-13)
- **Files:** `lit-state.ts` (`setAttribute` replaces the cycle), new `lit-progress.ts` (energy, quest, achievements) and
  `lit-mode.ts` (mode, rest, streak), each with its test. Pure functions; nothing derived is kept; no `Date`.
- [x] Commit: `feat(demos): rules of the LIT energy, quest, rests and modes`

### Task 5: header and tabs (AC-5, AC-14)
- **Files:** `lit-header.tsx` (from `lit-score.tsx`), `lit-demo.tsx`, `lit-texts.ts` split per tab.
- [x] Commit: `feat(demos): LIT header and its four tabs`

### Task 6: Today (AC-6, AC-7, AC-8)
- **Files:** `today-tab.tsx`, `attribute-picker.tsx`, `weekly-quest.tsx`, `planned-assistant.tsx`, each with its test.
- [x] Commit: `feat(demos): LIT today, with the quest and the planned assistant`

### Task 7: Hero and Achievements (AC-9, AC-10, AC-11)
- **Files:** `hero-tab.tsx`, `hero-week.tsx`, `achievements-tab.tsx`, each with its test.
- [x] Commit: `feat(demos): LIT hero, the week and the achievements`

### Task 8: Mode (AC-12, AC-13)
- **Files:** `mode-tab.tsx` + test.
- [x] Commit: `feat(demos): LIT modes, relaxed and challenge`

### Task 9: showcase and browser tests (AC-3, AC-14, AC-15, "What must not break")
- **Files:** `lit-showcase.tsx`; `tests/e2e/demo-loops.spec.ts`, `demos.spec.ts`, `accessibility.spec.ts`, `reactions.spec.ts`,
  `weight.spec.ts`: the axe, width, height and Tab checks run on every tab.
- [x] Never a fixed wait: wait for the end of the motion (P-058).
- [x] Commit: `test(e2e): every screen of the LIT demo`

## Final check (before opening the PR)
- [x] The four checks, `pnpm lint:dead`, `pnpm lint:dup`, `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`
- [x] Every acceptance criterion has a test (AC-1 to AC-21)
- [x] Reviewers: quality and front end (2026-12-25, two separate agents); what they found is in `decisions.md`, D-15 and D-16, and P-085 to P-087
- [x] `docs/system/products.md`, `site.md`, `effects.md` updated; `specs/README.md`: "done"; `DESIGN.md`: the motion rule below,
  proposed to the owner
- [x] `docs/pending.md`: the rows below are P-059 to P-071, and P-045 and P-048 are updated (2026-12-23)

**Part 1 (tasks 1 to 4), 2026-12-23:** the checks above, both reviewers and the three `docs/system/` files are done for it. Part 2 goes
through the whole list again.

**Motion rule to propose for `DESIGN.md`:** "The object itself tells the result: a digit rolls, a button becomes its own
answer. One thing moves per action, and it settles like something with weight (2026-12-22)."

**Rows for `docs/pending.md`** (added on 2026-12-23, P-059 to P-071): a skill for interface animation, type `kit` (owner, 2026-12-22: yes; it is written from the look the owner approves) · Skills and Tracker move from `ChoiceButtons` to `DemoTabs` · opening a demo on a chosen tab by
address · the LIT weekly boss without made-up users · what the real Forum needs (moderation, reports, minors, one vote per
account, how points are earned and spent) · what the real Creators needs: moderation of the videos sent, their copyright,
minors sending them, payment of campaigns and its legal side, the platforms' API terms · an address that
changes to `#try-<app>` at the exact moment React wakes up is lost, and the demo does not open (seen only by a script; 22 taps out of 22
worked with the processor 6 times slower) · the research of the six
official design systems (`docs/research/design-systems.md`): read again by 2027-06-23, and a skill for layout and motion made from it in the
kit, type `kit` (owner, 2026-12-23: yes) · that research moves to the owner's private research repository, in a folder of this site,
**after** the kit's next updates (owner, 2026-12-23); the addresses to it in `docs/` change in the same task · three visual changes the
research proposes (shorter lines on the computer, colors without the spring, two motion rules in `DESIGN.md`), waiting for the owner's ok · the ten-minute test of a game inside an app (`docs/briefs/lit.md`), and the kit's note on Flutter and Flame, type
`kit` · the vote for study platforms: one tap on the landing, no email, a spec of its own (owner, 2026-12-23; `docs/briefs/skills.md`) · P-045 updated (two modes,
Tranquilo and Desafio) · P-048 updated (what is left).
