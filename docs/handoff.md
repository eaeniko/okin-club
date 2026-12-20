# Handoff

Last updated: 2026-12-19, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- Trail item F0.6 is done on branch `chore/f0-6-personal-data`: `docs/privacy.md` filled in
  (inventory, providers, rights through `privacy@okin.club`, no cookies or analytics in the MVP, "When
  to update this file"), journal entry, one concept in `docs/learning.md`.
- The owner pushes and opens the pull request (commands given in the session).

## Next step
1. Next fixed trail item: F0.7 (own login or Okin ID): likely `[-]` for okin.club with a reason (no
   login in the MVP; login is the Okin ID, P-003). Then F0.8 (stack ADR, the big one).
2. Road to the "Under construction" page (MVP step 1) = F2.6, the first production deploy: F0.7, F0.8,
   F1 (stack install, lint, tests, CI, accounts), F2.1, F2.2, F2.5 (F2.3/F2.4 likely `[-]`: no
   database). P-005 and P-006 go into that page's spec.
3. Before the waitlist goes live: `privacy@okin.club` forwarding set up by the owner; P-019.

## How the owner wants PR commands
Ready to paste, with the branch name (never a `<number>` placeholder): push, `gh pr create`, and option
"B": `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;` then a `--json name,bucket`
filter (every check except `Vercel` pass or skipping, at least one check, `ci` present) piped to
`grep -qx true && gh pr merge <branch> --repo eaeniko/okin-club --merge --delete-branch`. Once the
ruleset and "Allow auto-merge" are on, `gh pr merge <branch> --repo eaeniko/okin-club --merge --auto
--delete-branch` does the same natively. Drop the `Vercel` exception once the "Under construction"
page deploys.

## Open decisions
- P-003 (login address and the root ADR), P-010 (member number, profile address), P-004 (design
  vocabulary), P-007 (repository strategy ADR, license per product), P-009 (public study map, out of
  the MVP).

## Do not
- Ask the owner to add the Administration permission to the terminal token: repository settings are
  changed in the web interface.
- Push, open a pull request, merge or change repository settings from inside the AI session: the owner
  does it, in a separate terminal.
- Offer a "post do dia": the owner writes one weekly post about Okin, from a session at the projects
  root.
- Turn off a hook, a CI check, a Semgrep rule or the ruleset, or use `--no-verify`, to get past a block.
- Stage `.env.example` or the untracked dotfiles and `.claude/` folders the sandbox shows as
  placeholders: stage files by name.

## Resume line
Read `docs/handoff.md`, then start trail item F0.7 (own login or Okin ID).
