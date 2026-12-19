# 0001 Repository visibility and license

- Status: accepted
- Date: 2026-12-18
- Related spec: none (a decision about the repository, not a feature)
- Supersedes: none
- Review on: when Okin opens a company, when someone else contributes code, or after the trademark
  search (trail item F0.3)

## Context and problem
This repository holds the okin.club landing: its code, its documentation (specs, journal, ADRs) and the
Okin brand content (name, logo, product texts, images). ADR 0003 already made it public, for build in
public. Until now it had no `LICENSE`, so it was "all rights reserved": anyone could read it, nobody
could reuse it. Which license does it get, and what stays out of it?

The visibility also decides which protections GitHub gives for free: a public repository gets rulesets,
secret scanning, push protection, CodeQL and private vulnerability reporting; a private repository on
the Free plan gets none of them.

## Decision drivers
- Build in public: the code and the process can be read and reused.
- The value of this repository is the brand and the content, not the code of a landing page.
- A license protects neither an idea nor a brand (Lei 9.610/98, art. 8; Lei 9.609/98, art. 6, III):
  the brand is protected by the trademark registration (F0.3) and by saying what forks may use.
- Simple for a solo beginner; no custom license.

## Options considered
Visibility:
- A. Public on the Free plan (already decided in ADR 0003).
- B. Private with GitHub Pro.
- C. Private on the Free plan, with local protection only.

License:
1. MIT for the code and the documentation; the Okin name and logo and the site's own content left out
   (all rights reserved).
2. No license (all rights reserved), opening it later.
3. AGPL-3.0.
4. Apache-2.0 (MIT plus a patent grant, a written trademark exclusion and a `NOTICE` file).

## Decision
Visibility: **A. Public**, as ADR 0003 decided: it is the only option that builds in public and keeps
the server-side protections free.

License: **1. MIT** (`LICENSE`, "Copyright (c) 2026 Nikolai Cinotti (eaeniko)") for the code and the
documentation, because the code of a landing page is not what needs protecting and an open license
makes build in public real. The Okin name and logo and the site's own content (product texts,
illustrations, images, screenshots) are **not** covered: all rights reserved, stated in the README
("License" section). A fork uses its own name and logo and does not present itself as Okin.

Owner's choices (2026-12-18): option 1; copyright holder "Nikolai Cinotti (eaeniko)" (Lei 9.610/98,
art. 12 allows the civil name, an abbreviation or a pseudonym); the rights may move to a company once
Okin has one (trail item F0.10).

This ADR covers only this repository. Each Okin repository picks its own license in its own ADR
(P-007). The owner leans toward AGPL-3.0 for the products with a server (hub, Okin ID, apps), so that
whoever offers a modified version over the network has to open it, plus a contributor license
agreement (CLA) if the option to sell a separate license must stay open. To confirm in each product:
AGPL protects less on code that is almost all AI-generated (knowledge base A22).

This is not legal advice; with revenue or a business customer, talk to a lawyer.

### Rejected alternatives (don't reopen without a new fact)
- 2. No license: "look but do not use" weakens build in public and leaves outside contributions legally
  unclear; its one gain (it can be undone) matters little for the code of a landing page.
- 3. AGPL-3.0: made for a server with valuable logic; on a landing page it scares off reuse and
  protects nothing that matters.
- 4. Apache-2.0: fits "no brand, keep the credits" slightly better, but for a landing page its effect
  equals MIT plus the README notice, and MIT is simpler. The owner chose MIT knowing this.

### Consequences
- Good, because the repository is open source for real: anyone can learn from it and reuse the code,
  keeping the copyright notice.
- Good, because the brand and the content stay reserved, in writing; the trademark registration (F0.3)
  gives that real force.
- Bad, because code published under MIT stays MIT in every copy: a later license change only applies
  to new versions.
- Bad, because anyone may close a derivative of this code (MIT allows it); accepted, since the value is
  not in this code.
- Bad, because "the site's own content" is a description, not a list of folders: once the folder
  structure exists (F1.4), the README names the folders that hold it.
- The owner's full name is public in `LICENSE` (owner's choice).
- When to revisit: a company (F0.10); outside contributions (then the DCO, `git commit -s`, and an AI
  policy in `CONTRIBUTING.md`, A22); the trademark registration (then a `TRADEMARKS.md` policy); a fork
  that misuses the brand.

## How to apply it (checklist after deciding)
The owner applies it in the GitHub web interface (Settings). The owner's terminal token has no
Administration permission, on purpose: that permission can change or delete the repository, too much
power for a token stored on disk for a one-time setup (least privilege; the API calls returned 403 on
2026-12-19). Applied by the owner on 2026-12-19: the ruleset checked through
`gh api repos/eaeniko/okin-club/rulesets` (active, no bypass, the nine checks below); the other items,
which the read-only token cannot see, confirmed by the owner.
- [x] General → Pull Requests: only **Allow merge commits**, default message "Pull request title and
      description"; squash and rebase off (ADR 0002); **Automatically delete head branches** on;
      **Allow auto-merge** on (owner, 2026-12-18: merge on green with `gh pr merge --auto`, which only
      merges once the required checks pass).
- [x] Actions → General → Workflow permissions: read only; "Allow GitHub Actions to create and approve
      pull requests" off.
- [x] Actions → General: approval required for every external contributor; "Require actions to be
      pinned to a full-length commit SHA" on (not verified on a personal Free account: turn it on and
      check).
- [x] Code security: Dependabot alerts and security updates; secret scanning and push protection;
      CodeQL (default setup); private vulnerability reporting.
- [x] `main` ruleset from `docs/github/ruleset-main.json` (Settings → Rules → Rulesets → New ruleset →
      Import a ruleset; if the import refuses the file, create it by hand with the same rules): blocks deletion and force push on `main`,
      requires a pull request (0 approvals: alone, you cannot approve your own), merge commit only,
      resolved conversations, the branch up to date and the checks `ci`, `gitleaks`, `dependencies`,
      `semgrep`, `actionlint`, `zizmor`, `spec-ref`, `pr-title` and `pr-commits`. `Vercel` is not
      required while there is no app to build. Nobody has a bypass; emergency: disable the ruleset,
      fix, enable it again and record it.
- [ ] Later, after commit signing over SSH is set up: add `{ "type": "required_signatures" }` to the
      ruleset.
