# Plan 003: The landing gets its life back

- **Spec:** `specs/003-landing-fidelity/spec.md`. The owner asked for the round and for the work to start in the same message
  (2026-12-22), so this plan is the record of the order followed, finished after the code; it was not approved before it.
- **Branch:** `feat/003-landing-fidelity`

## Tasks
1. [x] **Motion** (AC-1 to AC-3): the falling demo, its word and dust, the squash of a button, the lift of a card, shorter
   reactions at 24 drawings a second. `src/app/motion.css`, `src/lib/effects/`, `src/features/demos/demo-landing.tsx`.
2. [x] **Header and floating control** (AC-4 to AC-6): `src/app/[lang]/_components/`.
3. [x] **Roadmap page** (AC-7 to AC-10): `src/app/[lang]/roadmap/`, `src/features/roadmap/`, `content/roadmap.json`,
   `src/lib/locales.ts`, the build in two passes and the sitemap.
4. [x] **Pictures** (AC-11 to AC-13): 21 CC0 photos, `ASSETS.md` and the test that asks for a line there.
5. [x] **Skills** (AC-14 to AC-17): the two cards on top, the goal of the week, the filter, the skill tree.
6. [x] **Tracker** (AC-18, AC-19): diary, episodes, profile, year.
7. [x] **Reviews**: `quality-reviewer` and `front-ux-reviewer`.

## What the reviews and the browser tests changed
- The drawings came out at 20 a second on a 60 Hz screen, not 24: `drawing-clock.ts` now makes up for the lateness.
- A press on the edge of a button was lost when the button squashed; a card flickered with the mouse at its bottom edge.
- The landing of a demo silenced the last result for a screen reader.
- The goal of the week was hidden by an achievement of the same lesson; a double click moved the wrong course.
- The axe, width, height and Tab tests now run on every screen of a demo, not only on the first. They found texts cut at
  195 px in the skill tree and in the year.

## Left out
- The two cards on top of Skills disappear when every course is finished, and the focus goes with them. It takes more than
  60 presses.
- What only a real device or CI can tell: P-036.
