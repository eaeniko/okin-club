# Handoff

Last updated: 2026-12-18, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- PR #4 (F0.2, MVP scope) is merged. Trail item F0.4 started on branch
  `chore/f0-4-visibility-license` (from `main` at `1d10783`): only one commit so far, a concept row in
  `docs/learning.md` (the journal `Share:` line). The session stopped on a usage limit before the ADR.
- Read so far for F0.4: `docs/adr/0001-visibility-and-license.md` (still the template,
  `Status: proposed`). Not read yet: knowledge base A22 and A18.

## Next step
1. F0.4: read A22 and A18 (`knowledge-base` skill), then propose to the owner the license options for
   this public repository (ADR 0003 already made it public; correction 11: closing the code is not a
   protection, the trademark is) with a recommendation, one question at a time. Fill in ADR 0001
   (Decision, Consequences), set `Status: accepted`, add `LICENSE` if the choice is an open license.
2. The ADR 0001 checklist (Settings, `docs/github/ruleset-main.json`, secret scanning, push protection,
   CodeQL, private vulnerability reporting) is applied **by the owner**: hand over the ready commands.
   The ruleset makes the checks required on `main`, which later allows `gh pr merge --auto`.
3. Owner said yes (2026-12-18) to a kit row in `docs/pending.md` (next number P-011, type `kit`): the
   global rule offers "post do dia" on every `Share: yes`; it should follow the owner's posting cadence
   (weekly). Not recorded yet.
4. Owner: delete the merged remote branch `chore/f0-2-mvp-scope` if it is still there.

## How the owner wants PR commands
Ready to paste, with the branch name (never a `<number>` placeholder): push, `gh pr create`, and option
"B": `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;` then a `--json name,bucket`
filter (every check except `Vercel` pass or skipping, at least one check, `ci` present) piped to
`grep -qx true && gh pr merge <branch> --repo eaeniko/okin-club --merge --delete-branch`. Drop the
`Vercel` exception once the "Under construction" page deploys.

## Open decisions
- P-003 (login address and the root ADR), P-010 (member number, profile address), P-004 (design
  vocabulary), P-007 (repository strategy ADR), P-009 (public study map, out of the MVP).

## Do not
- Push, open a pull request or merge from inside the AI session: the owner does it, in a separate
  terminal.
- Offer a "post do dia": the owner writes one weekly post about Okin, from a session at the projects
  root.
- Turn off a hook, a CI check or a Semgrep rule, or use `--no-verify`, to get past a block.
- Stage `.env.example` or the untracked dotfiles and `.claude/` folders the sandbox shows as
  placeholders: stage files by name.

## Resume line
Read `docs/handoff.md`, then continue trail item F0.4 on branch `chore/f0-4-visibility-license`: read
A22 and A18 and propose the license for ADR 0001.
