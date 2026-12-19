# Handoff

Last updated: 2026-12-19, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- Trail item F0.4 is done on branch `chore/f0-4-visibility-license`: ADR 0001 accepted (public; MIT for
  the code and docs, copyright "Nikolai Cinotti (eaeniko)"; the Okin name, logo and the site's own
  content left out, all rights reserved), `LICENSE`, README "License" section, P-007 updated with the
  license lean (AGPL-3.0 for the products with a server), P-011 (kit: no daily post offer) and P-012
  (settings checklist, applied by the owner), journal entry, three concepts in `docs/learning.md`.
- The owner applies the ADR 0001 settings and the `main` ruleset in the GitHub web interface (the
  terminal token has no Administration permission, on purpose), then pushes and opens the pull request
  (commands given in the session).

## Next step
1. Owner: P-012. After the ruleset is on, check it with
   `gh api repos/eaeniko/okin-club/rulesets` (the read-only token sees it) and tick the ADR 0001
   checklist with the owner's confirmation of the other settings; the P-012 row leaves in that PR.
2. Next fixed trail item: F0.5 (minimum age and ECA Digital, an ADR). The landing collects no data until
   the waitlist (MVP step 3); the waitlist and every product follow the F0.5 ADR. Free items that can
   come first: F0.3 (trademark search at INPI: it gives the brand exclusion of ADR 0001 real force),
   F0.9, F0.11.
3. Several later items are short ADRs or "does not apply" (`[-]` with a reason) for a site with no login
   and no database, e.g. F0.7 (login is the Okin ID) and F2.3/F2.4 (no database).
4. Optional: the "How to know it worked" section of `docs/product.md` is still empty.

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
Read `docs/handoff.md`, check P-012 (ruleset and settings of ADR 0001), then start trail item F0.5
(minimum age), or F0.3 first if the owner prefers.
