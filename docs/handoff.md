# Handoff

Last updated: 2026-12-19, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- Trail item F0.5 is done on branch `chore/f0-5-minimum-age`: ADR 0004 accepted (okin.club is for
  people aged 13 and over and collects no age data; the waitlist shows "for people aged 13 and over"
  and asks only for the email), `docs/privacy.md` "Children and teenagers" updated, journal entry, two
  concepts in `docs/learning.md`. New pending type "Study" (P-016) and items P-015 to P-019.
- The owner pushes and opens the pull request (commands given in the session).

## Next step
1. Next fixed trail item: F0.6 (personal data, purpose and legal basis: `docs/privacy.md`). Then F0.7
   (login: likely `[-]` for okin.club, login is the Okin ID) and F0.8 (stack ADR, the big one).
2. Road to the "Under construction" page (MVP step 1) = F2.6, the first production deploy: F0.6–F0.8,
   F1 (stack install, lint, tests, CI, accounts), F2.1, F2.2, F2.5 (F2.3/F2.4 likely `[-]`: no
   database). P-005 and P-006 go into that page's spec.
3. Optional: the "How to know it worked" section of `docs/product.md` is still empty.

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
Read `docs/handoff.md`, then start trail item F0.6 (personal data in `docs/privacy.md`).
