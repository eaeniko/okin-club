# Plan NNN: <short title>

<!--
Plan template. Copy it to specs/NNN-<slug>/plan.md, after the spec is APPROVED.
- Small tasks (2 to 15 minutes each), in the order they will be done.
- TDD in every task with logic: the test comes BEFORE the code and has to FAIL first.
- One commit per task, in Conventional Commits.
- No refactoring or "bonus improvement" outside what the spec asks for.
-->

- **Spec:** `specs/NNN-<slug>/spec.md` (approved on YYYY-MM-DD)
- **Branch / worktree:** `feat/NNN-<slug>` (worktree in `.worktrees/` if used)
- **Files that will probably change:** <short list; before creating a new file, look for an equivalent>

## Tasks

### Task 1: <name> (covers AC-1)
- **Files:** <test: `path/x.test.ts` · code: `path/x.ts`>
- [ ] Write the test that describes the behavior (cites "AC-1" in its name or in a comment)
- [ ] Run it and **watch it fail** for the right reason: `pnpm test <file>` (paste the failure)
- [ ] Write the minimum code to pass
- [ ] Run it and watch it pass: `pnpm test <file>`
- [ ] Refactor if needed, with the tests green
- [ ] Commit: `feat(<area>): <description>`

### Task 2: negative security tests (covers the spec's Security section)
- [ ] No login → 401
- [ ] A user of another account → 403/404 (read, edit and delete)
- [ ] Invalid input or an extra field (`role`, `userId`, `price`) → 400
- [ ] <race: N parallel requests → 1 success, if there is a limit or money>
- [ ] Commit: `test(<area>): negative authorization and validation cases`

### Task N: <name> (covers AC-N)
- [ ] ...

## Final check (before opening the PR)
- [ ] `pnpm lint` · `pnpm typecheck` · `pnpm test` passing (paste the output summary)
- [ ] Every acceptance criterion of the spec has a test (AC-1 ... AC-N)
- [ ] Reviewers: `quality-reviewer` + the ones of the areas marked in the spec
- [ ] `docs/system/<area>.md` updated with the new behavior
- [ ] `specs/README.md`: status "done"
- [ ] ADR created, if there was a decision hard to undo
- [ ] `.env.example` and README updated, if a variable or command changed
- [ ] PR with the template filled in and the line `Spec: specs/NNN-<slug>`
