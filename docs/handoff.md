# Handoff

Last updated: 2026-12-19, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- Trail item F0.8 is marked `[x]` on branch `chore/f0-8-stack-architecture`: ADR 0005 accepted
  (Next.js 16 static first on the existing Vercel project, Hobby plan; no API of its own; no database in
  MVP steps 1 and 2; Resend from step 3; performance targets) and `docs/architecture.md` filled in.
- Every fixed item of F0 is resolved; F0.3, F0.9, F0.10 and F0.11 are free-order items, still open.
- The owner pushes and opens the pull request (commands given in the session).

## Next step
1. Phase F1 (Foundation): F1.1 (repository link) and F1.2 (environment: `node -v`, `pnpm -v`), then
   F1.3: install Next.js with the official generator in a temporary folder outside the repository
   (README "First steps"), a release at least 7 days old, versions checked in the registry.
2. Road to the "Under construction" page (MVP step 1) = F2.6: F1, F2.1, F2.2, F2.5. Mark F2.3 and F2.4
   `[-]` when the trail reaches them, citing ADR 0005 (no database until the waitlist spec). P-005,
   P-006 and P-020 (the Okin logo) go into that page's spec, together with the hash-based Content
   Security Policy and the language routing (ADR 0005).
3. Before the waitlist goes live: `privacy@okin.club` forwarding set up by the owner; P-019; the
   waitlist spec decides whether a database comes in (ADR 0005).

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
  vocabulary, before F1.11), P-007 (repository strategy ADR, license per product), P-009 (public study
  map, out of the MVP), P-020 (logo on the "Under construction" page).

## Do not
- Add an API, an i18n library or a database "for later": ADR 0005 names the trigger for each.
- Load a third-party script, a font CDN or an embed on any page (ADR 0005, `docs/privacy.md`).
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
Read `docs/handoff.md`, then start phase F1 of the trail (F1.1 and F1.2, then F1.3: install the
Next.js stack).
