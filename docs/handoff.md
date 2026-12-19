# Handoff

Last updated: 2026-12-18, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- PR #3 (F0.1) is merged. Trail item F0.2 is done on branch `chore/f0-2-mvp-scope`: sections MVP
  (three steps: "Under construction" page → visual landing with a disabled waitlist button → working
  waitlist) and Out of the MVP in `docs/product.md`, approved by the owner; journal entry
  (`Share: yes`); one concept in `docs/learning.md` (purpose limitation).
- The owner pushes the branch and opens the pull request (commands given in the session).

## Next step
1. Owner: push `chore/f0-2-mvp-scope`, open the PR, check that every check except the hosting preview
   is green, merge with `gh pr merge <number> --merge --repo eaeniko/okin-club --delete-branch`.
2. Next fixed trail item: F0.4 (visibility and license). `docs/adr/0001-visibility-and-license.md` is
   still the template (`Status: proposed`, no choice marked): fill it in with the owner and accept it.
   ADR 0003 already says the repository is public.
3. F0.3 (name and trademark search, INPI) is free order and can come before F0.4.
4. Several later items are short ADRs or "does not apply" (`[-]` with a reason) for a site with no
   login and no database, e.g. F0.7 (login is the Okin ID) and F2.3/F2.4 (no database).
5. Optional, not part of F0.2: the "How to know it worked" section of `docs/product.md` is still empty.

## Open decisions
- P-003: hub on `app.okin.club` (decided); still open: the login address (`id.okin.club`
  recommended) and the ADR in the root folder.
- P-010: member number and the profile address (`okin.club/name` recommended, with a reserved-name
  list before the first sign-up).
- P-004 (design vocabulary), P-007 (repository strategy ADR), P-009 (public study map, out of the
  MVP: its own spec after the "Under construction" page).

## Do not
- Push, open a pull request or merge from inside the AI session: the owner does it, in a separate
  terminal.
- Paste several `!` lines at once in Claude Code: only the first `!` is the shell-mode marker.
- Turn off a hook, a CI check or a Semgrep rule, or use `--no-verify`, to get past a block.
- Stage `.env.example` when `git status` shows it modified inside the sandbox: the sandbox hides the
  file, nothing changed in it. The same goes for the untracked dotfiles and `.claude/` folders the
  sandbox creates as placeholders: stage files by name.

## Resume line
Read `docs/handoff.md`, then start trail item F0.4 (fill in and accept ADR 0001, visibility and
license), or F0.3 first if the owner prefers.
