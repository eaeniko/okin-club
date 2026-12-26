# Plan 014: One line on top of a demo

- **Spec:** `specs/014-demo-bar/spec.md` (approved on 2026-12-25)
- **Branch / worktree:** `feat/014-demo-bar`
- **Files that change:** `src/components/ui/effects-button.tsx` (new, taken out of `floating-effects.tsx`), `floating-effects.tsx`,
  `src/features/demos/demo-stage.tsx`, `demo-content.tsx`; tests: `tests/e2e/demo-bar.spec.ts` (new), `effects-panel.ts`, `demos.spec.ts`,
  `accessibility.spec.ts`, `demo-stage.test.tsx`

## Tasks

### Task 1: the tests first (AC-1 to AC-9)
- [x] `demo-bar.spec.ts` and the changed tests, run and **seen failing** for the right reason
### Task 2: the button of the site becomes a shared piece (AC-10)
- [x] `EffectsButton` in `components/ui`; `FloatingEffects` keeps only its place on the page; the tests of the page stay green
### Task 3: the bar in one line and the button in the content (AC-1 to AC-9)
- [x] `demo-stage.tsx` and `demo-content.tsx`; every test green
### Task 4: the docs
- [x] `DESIGN.md`, `docs/system/effects.md`, `docs/system/products.md`, spec 003 AC-6, `specs/README.md`, `docs/pending.md`, journal, handoff

## Final check (before opening the PR)
- [x] `lint` · `format:check` · `typecheck` · `test` · `lint:dead` · `lint:dup` · constitution · `build` · `test:e2e`
- [x] Reviewers: `quality-reviewer`, `front-ux-reviewer`
