# Handoff

Last updated: 2026-12-18, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- PR #1 is merged. Trail item F0.1 is done on branch `chore/f0-1-product`: Problem, Who it is for,
  Proposal and two Risks rows in `docs/product.md`; P-003 and P-007 updated with the owner's choices;
  journal entry (`Share: yes`, for the weekly post, not a daily one); concepts in `docs/learning.md`.
- The owner pushes the branch and opens the pull request (commands given in the session).

## Next step
1. Owner: push `chore/f0-1-product`, open the PR, check that every check except the hosting preview is
   green, merge with `gh pr merge <number> --merge --repo eaeniko/okin-club --delete-branch`.
2. Trail item F0.2 (MVP and Out of the MVP in `docs/product.md`), on a new branch from an up-to-date
   `main`. The owner's focus: the landing first, to start promoting Okin. With no login and no
   database here, several later items are short ADRs or "does not apply" (`[-]` with a reason), e.g.
   F0.7 (this site has no login; login is the Okin ID) and F2.3/F2.4 (no database).
   Already decided by the owner (2026-12-18), to write down:
   - MVP in three steps: "Under construction" page with links to Discord, GitHub and X → the visual
     landing (every available app, roadmap, news) with the waitlist button **disabled** ("coming
     soon" + Discord link; never a form that accepts an email and drops it) → the working waitlist
     (after F3.5 privacy policy and F2.8 email domain; ADR 0003, P-005).
   - Out of the MVP, to confirm with the owner: hub, login (Okin ID), ads (P-006 only carries
     `ads.txt`), light mode (ADR 0003), each product's own landing (lives in its own repository).
   - The owner allows reusing the UX writing of the current okin.club page as a starting point; the
     text can be refined.

## Open decisions
- P-003: hub decided on `app.okin.club` (owner, 2026-12-18); `okin.club` stays public, without login;
  every address short and clean. Still open: the login address (`id.okin.club` recommended) and the
  ADR in the root folder.
- P-010: member number (#0001 = owner; never the internal ID) and the profile address
  (`okin.club/name` recommended for the owner's taste, with a reserved-name list before the first
  sign-up).
- P-004 (design vocabulary), P-007 (repository strategy ADR), P-009 (public study map).

## Do not
- Push, open a pull request or merge from inside the AI session: the owner does it, in a separate
  terminal.
- Paste several `!` lines at once in Claude Code: only the first `!` is the shell-mode marker.
- Turn off a hook, a CI check or a Semgrep rule, or use `--no-verify`, to get past a block.
- Stage `.env.example` when `git status` shows it modified inside the sandbox: the sandbox hides the
  file, nothing changed in it.

## Resume line
Read `docs/handoff.md`, then start trail item F0.2 (MVP and Out of the MVP in `docs/product.md`).
