# Handoff

Last updated: 2026-12-18, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- The repository was bootstrapped from the kit template. `main` was created on GitHub at the template
  commit (`e8ac3ee`), because a pull request needs an existing base branch. Every later change goes
  through a pull request.
- PR #1 (`chore/rebuild-decisions`) is open: ADR 0003, pending items P-001 to P-008, learning notebook,
  journal entry, the template's `.claude/settings.json` and `.env.example`, and this handoff.
- Local hooks are installed (`scripts/setup-environment.sh`): gitleaks, Conventional Commits, block
  push to `main`, constitution.

## Next step
1. Owner: P-008 (default branch `main` on GitHub, production branch `main` on the hosting project),
   then green checks on PR #1 and the merge: `gh pr merge 1 --merge --repo eaeniko/okin-club`.
   The hosting preview check is expected to fail until there is a `package.json`.
2. Trail item F0.1: problem, audience and proposal in `docs/product.md` (`trail` skill first).

## Open decisions
- P-003 (where the ecosystem central lives), P-004 (design vocabulary), P-007 (repository strategy
  ADR, in the root folder).
- Kit suggestions raised in this session are waiting for the owner's ok; the owner has the details.

## Do not
- Push, open a pull request or merge from inside the AI session: the owner does it, in a separate
  terminal.
- Paste several `!` lines at once in Claude Code: only the first `!` is the shell-mode marker; on the
  next lines bash reads `!` as "negate" and skips what comes after `&&`.
- Turn off a hook or use `--no-verify` to get past a block.

## Resume line
Read `docs/handoff.md`, then start trail item F0.1 (problem, audience and proposal in `docs/product.md`).
