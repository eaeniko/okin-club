<!--
PR title in Conventional Commits (it goes into the merge commit). Every commit too (check "pr-commits"):
  feat: ...   fix: ...   docs: ...   refactor: ...   test: ...   chore: ...   ci: ...
CI checks the title (check "pr-title").
-->

Back-end: <!-- touches | does not touch (route, Server Action, database, login, permission, webhook, secret) -->

Spec: 

<!--
On the "Spec:" line above, write ONE of:
  - the path of this change's spec, as specs/NNN-name (replace NNN with the folder number);
  - the word mini, only for text, color, typo or a visual tweak without logic.
CI checks it (check "spec-ref"). Login, money, personal data, database and deploy are NEVER mini.
-->

Size: <!-- mini | normal | large (see specs/README.md) -->

## What changes (1 to 3 lines)


## How I verified it
- [ ] `pnpm lint`, `pnpm typecheck` and `pnpm test` passed (summary of the output below)
- [ ] Every acceptance criterion of the spec has a test (or I explain here why not)
- [ ] I tested the main flow (by hand or e2e)
- [ ] Bug fixed? The regression test fails without the fix, passes with it and fails again when it is undone (red, green, red); cause: Proven, Inferred or Unknown

## Security and privacy
- [ ] No secret, `.env` or real personal data in the diff
- [ ] New route/action: it authenticates, validates the input, checks the resource owner and returns only what is needed
- [ ] Negative tests: not logged in (401), a user from another account (403/404), invalid input (400)
- [ ] New package? I checked that it exists, its exact name, that the version is 7 days old or more, and the license
- [ ] Changed `.github/`, `.claude/`, `.devcontainer/`, `lefthook.yml`, `scripts/`, `AGENTS.md` or `CLAUDE.md`? I reviewed it line by line
- [ ] Back-end: touches? Security review (with Claude: `/security-review`) run on YYYY-MM-DD; each finding and what was done:
  <!-- finding → fixed in this PR | became P-NNN in docs/pending.md | false positive (why) -->
- [ ] Fails closed: with the dependency down, the route denies (test: <name>)

## Not verified
<!-- What you could NOT test or check, and why. "Nothing" is a valid answer. -->

## Pending items resolved
<!-- One line per row deleted from docs/pending.md: P-NNN: <the item, short>. A "Security? yes" row in a public repository: write only "P-NNN: reserved (security)"; the PR is public while open, so the description goes in the published advisory once the fix is in production. "None" is a valid answer. -->

## Out of this PR
<!-- Problems seen and left for later, with their P-NNN in docs/pending.md (e.g. P-004). -->

## Documentation
- [ ] `docs/system/<area>.md` updated (or: this change does not change behavior)
- [ ] Spec status updated in `specs/README.md`
- [ ] ADR in `docs/adr/` if the decision is hard to undo
- [ ] `.env.example` and `README.md` updated, if a variable or command changed
