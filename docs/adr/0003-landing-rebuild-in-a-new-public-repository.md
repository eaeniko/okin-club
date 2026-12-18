# 0003 Rebuild the okin.club landing in a new public repository, starting with an "Under construction" page

- Status: accepted
- Date: 2026-12-18
- Related spec: none (decided before the repository had content)
- Supersedes: none
- Review on: when the landing replaces the "Under construction" page in production

## Context and problem
The first okin.club landing grew without the kit's structure (specs, trail, tests, docs). Fixing it in
place would mix old and new history, and the old repository holds material that must never become
public. How do we rebuild the landing in the open (build in public) without exposing that material and
without leaving the domain broken while the new landing is being made?

## Decision drivers
- Build in public: the code and the process can be seen.
- Nothing from the old repository that must stay private can leak into the new history.
- Short downtime is acceptable: the owner accepts a short "page not found" (404) on the domain while the
  "Under construction" page is being made (2026-12-18), because it is fixed within days.
- Follow the kit's trail from F0, with no skipped step.

## Options considered
- A. A new public repository; the old one stays private and archived.
- B. Clean up the old repository and make it public.
- C. Keep everything private.

## Decision
Chosen option: "A. A new public repository", because a fresh history is the only way to be sure that
nothing private from the old one goes public, and it lets the rebuild follow the trail from the start.
Visibility and license are recorded in ADR 0001.

Decisions taken together with it (owner, 2026-12-18):
1. The old landing stays in a private, archived repository, tagged `legacy-landing`.
2. The first production deploy of this repository is an "Under construction" page; the landing is
   built on preview deployments and only replaces that page when it is ready.
3. The first launch is **dark mode only**; light mode comes later.
4. **English first**, with a pt-BR language selector that also changes `<html lang>`.
5. The waitlist moves from Formspree to Resend; its spec is written **last**, after the landing.
   The gap this opens is P-005.

### Rejected alternatives (don't reopen without a new fact)
- B. Clean up and open the old repository: the whole history would need to be cleaned, and one missed
  file is enough to expose what must stay private.
- C. Everything private: loses build in public and, on GitHub Free, the server-side protections that a
  public repository gets (see ADR 0001).

### Consequences
- Good, because the new history starts clean and public, with the kit's structure from the first commit.
- Good, because after the "Under construction" page, production only changes when something finished is
  ready (the landing is built on previews).
- Bad, because the domain may answer 404 for a short time before the "Under construction" page goes live,
  and `ads.txt` must be carried over in that first deploy (P-006).
- Bad, because the old landing's content and decisions have to be brought over by hand, one by one.
- Bad, because while the "Under construction" page is live there is no waitlist (P-005).
- When to revisit: when the landing replaces the "Under construction" page, or if the domain has to move
  before the page is ready.
