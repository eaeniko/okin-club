# Pending items

Everything that was left open and **not** resolved in the task where it showed up: a flaw seen in
passing, a decision nobody made, a missing test, something that could not be checked. So nothing gets
lost between one session and the next.

Last number used: P-020

## Rules
- **Last number used:** update the line above whenever a row is added; it never goes down.
- **Fixed number:** P-001, P-002... Never reuse a number, not even one of an item deleted by mistake:
  the next one is the "Last number used" line above plus one.
- **When closing a task:** what was left open becomes a row here. The PR cites the number in "Out of this PR".
- **When starting a task:** check whether it resolves any item. If it does, say which.
- **Do not fix in passing.** An item that is not part of the current task stays here until it has its
  own task (the diff stays in the requested scope).
- **A resolved item leaves the table** in the PR that resolves it; the PR lists it under
  `Pending items resolved`. To find a deleted item: `git log --oneline -S "P-NNN" -- docs/pending.md`
  (shows the commit that created it and the one that deleted it).
- **Only the project owner approves deleting a row**, in the current message; the deletion goes in
  the PR that resolves the item. The AI proposes; it does not delete alone.
- **In doubt between two types, it is "Security flaw".** And the "Security?" column says "yes" for any
  item that touches security, whatever its type (e.g. a "Missing test" for authorization).
- **Deadline:** every item has a fix-by date. A security flaw follows the fix deadlines (critical and already
  exploited: same day; high: 7 days; the rest: 30). For the others, the owner decides.
- **Security flaw open in production:** the row is in **bold** and the AI says so right away, without
  waiting for the end of the task.
- **Public repository:** an open security flaw is **not** described here. The row is only
  "P-NNN: reserved (security)", with type, "Deadline" and "Security? yes". The detail goes to a
  private place (a draft GitHub security advisory, under Security → Advisories, or the private `docs/`
  of the root folder). After the fix is in production the row leaves; the PR lists it only as
  "P-NNN: reserved (security)" (a PR is public while open), and the description goes in the published
  advisory. Reason: a list of open flaws in a public repository is a map for whoever attacks.
- No secret, internal URL or real personal data. Describe the problem, not the recipe to exploit it.

## Types
- **Security flaw:** someone can see, change or spend what they should not.
- **Flaw:** a bug that is not about security.
- **Pending decision:** you still have to choose something.
- **Missing test:** the code exists, but nothing proves it works.
- **Not verified:** it could not be checked (e.g. it only happens in production).
- **kit:** something the kit must fix, raised from this project (the fix goes to the kit, not here). When the
  kit records it, the row can leave. A "Security? yes" kit item is still open in the kit when its row leaves:
  the PR lists it only as "P-NNN: reserved (security)".
- **Study:** something the owner wants to learn, tied to this project (a concept, a file, a tool). It
  leaves when the study session is done and noted in `docs/learning.md`.

## Table

| No. | Pending item | Type | Security? | Seen in | Where to fix | Deadline |
|---|---|---|---|---|---|---|
| P-001 | The root folder's `CLAUDE.md` table and knowledge-base correction 17 still say `~/Projects/Okin-Club`; the real root is `~/projects/okin-club`, all folder names lowercase | kit | no | 2026-12-18, session | kit (root `CLAUDE.md` and the knowledge base) | owner decides |
| P-002 | Ready-to-paste `gh` commands must always carry `--repo <owner>/<repo>`, so they never act on the wrong repository (after the old landing repository was renamed, the inferred one can be wrong) | kit | no | 2026-12-18, session | kit (global rules / skills that print `gh` commands) | owner decides |
| P-003 | Where the ecosystem "central" lives (hub = logged-in member area where a person sees everything they have; Okin ID = central login; back end; database). Okin ID: its own app, repository and database; recommended URL `id.okin.club` (owner, 2026-12-18: "follow best practice"). Hub: **owner decided (2026-12-18): `app.okin.club`, in its own repository**, isolated from the landing; `okin.club` stays public and without login (showcase, roadmap, news). Every address short and clean, GitHub style: no tokens or noise in the URL; a rewrite to an internal path is fine. Profile address and member number: P-010. Each product shows the person's data of that product plus a "see everything on Okin" link (owner ok, 2026-12-18: organic discovery); showing everything inside a product only through the hub API with minimal scopes. Still open: the login address and the ADR that records all of this, written when login comes in | Pending decision | yes | 2026-12-18, session | ADR in the root folder (after the Okin ID research in the knowledge base) | before trail item F0.7 of the Okin ID |
| P-004 | One design-system vocabulary for every Okin product. Recommended: Tailwind 4 `@theme` as the engine + shadcn semantic token names (`background`, `foreground`, `primary`, `muted`...) + Okin extensions (brand, per-product accent). Waiting for the owner's ok | Pending decision | no | 2026-12-18, session | ADR in the root folder, then `DESIGN.md` | before trail item F1.11 |
| P-005 | The `okin.club` hosting project now builds from this repository (owner, 2026-12-18). The old landing and its Formspree waitlist form stay live only until the first successful production build from here; after that, no sign-ups until the Resend waitlist spec, which is written last (ADR 0003) | Pending decision | no | 2026-12-18, session | spec of the "Under construction" page | before the first production build |
| P-006 | Carry `ads.txt` (Google AdSense authorization of the domain) over to the first production deploy, with the same content the old site serves today: `google.com, pub-7328591460493456, DIRECT, f08c47fec0942fa0`. Showing ads later is a separate decision (cookies and personal data: privacy review) | Pending decision | no | 2026-12-18, session | spec of the "Under construction" page (`public/ads.txt`) | in the first production deploy |
| P-007 | Repository strategy across Okin products. Recommended: one repository per product; a product with two or more apps that share code (e.g. the same game on web and on mobile or desktop) becomes a monorepo inside that product; products talk only through the hub / Okin ID API (one login through OpenID Connect, minimal scopes; points and items change only in the hub, from idempotent events); shared code only as small versioned packages (design tokens, Okin ID client). Owner: ok if the API path is safe (2026-12-18). Product landings: the home page of each product's subdomain (e.g. `skills.okin.club/`), and the logged-in app under one path prefix on the same subdomain, its name chosen in each product's F0.8 (e.g. `/app`) (owner ok, 2026-12-18). License per repository, each in its own ADR: okin.club is MIT (ADR 0001); the owner leans toward AGPL-3.0 for the products with a server (hub, Okin ID, apps), with a CLA if selling a separate license must stay possible (2026-12-18). Draft in the 2026-12-18 repository-strategy research report (private studies repository) | Pending decision | yes | 2026-12-18, session | ADR in the root folder | with P-003 (before trail item F0.7 of the Okin ID) |
| P-009 | Show the owner's study progress (the private study map: courses per platform, trails, completed courses) on a public URL, as learning in public. To decide: which data goes public (e.g. course names and completed status only; never lesson lists or notes of paid courses, because of their licenses), where it lives (a page in this repository or the map published on its own) and who updates it (the AI on request until the owner has login and can mark progress). Until then, the progress is updated on request in a kit session | Pending decision | no | 2026-12-18, session | spec of its own (trail F4), after the "Under construction" page | owner decides |
| P-010 | Okin ID inputs from the owner (2026-12-18). (1) A member number by order of arrival, shown in the interface (the owner is #0001 everywhere): its own column, assigned by the database, never the internal ID, which stays a UUID (root rule 1) so nobody can guess other accounts by counting. (2) Public profile address: the owner finds `okin.club/@name` ugly and wants the cleanest one. Recommended for that: `okin.club/name` (GitHub, X and Instagram style), the one public profile address. No `/u/name` route or rewrite is needed: frameworks such as Next.js already let a fixed page (`/roadmap`) win over a dynamic one (`/[name]`); `/@name` may redirect to it as a courtesy. The profile on `okin.club` is read-only, fed by the hub's public API with only what the person chose to show; `app.okin.club` only has the screen to edit it. It holds here because `okin.club` keeps few pages of its own (hub on `app.okin.club`, login on the Okin ID). Conditions: a reserved-name list ready before the first sign-up (every `okin.club` page plus generic words such as `admin`, `okin`, `support`, `login`, `blog`, `news`, `roadmap`, `settings`, plus the language prefixes `en` and `pt-br`, because the language lives in the path, ADR 0005); a new `okin.club` page only with a name from that list; names unique regardless of upper or lower case, enforced by the database (`UNIQUE`) | Pending decision | yes | 2026-12-18, session | Okin ID spec and the P-003 ADR (root folder) | before trail item F0.7 of the Okin ID |
| P-011 | The global rule offers "Quer o post do dia?" on every journal entry with `Share: yes`; it should follow the owner's posting cadence (here: one weekly post about Okin as a whole, written from the projects root), so the daily offer stops for owners who post weekly | kit | no | 2026-12-18, session | kit (global rules "Routine" and the `build-in-public` skill) | owner decides |
| P-013 | Repository setup lessons for the template: (1) the ADR 0001 checklist suggests `gh api` for the ruleset, but a fine-grained terminal token without Administration (as it should be) gets 403: give web-interface steps; (2) add "Allow auto-merge" to the checklist and `gh pr merge <branch> --merge --auto` plus `gh pr checks <branch> --watch --required` to the branch-closing routine (auto-merge replaces the final click, not the review; back-end PRs: security review first); (3) ready commands always carry the branch name, never a `<number>` placeholder; (4) the hosting check (e.g. Vercel) stays out of the required checks until there is an app to deploy | kit | yes | 2026-12-19, F0.4 | kit (`template-projeto` ADR 0001 template, global "Routine") | owner decides |
| P-014 | Screenshots into Claude Code on WSL: an image copied on Windows (Lightshot "copy", Win+Shift+S) does not reach Alt+V/Ctrl+V in the WSL terminal, and describing the screen in text is slow. The owner wants screenshots without saving them for good. Options to evaluate in the kit: (a) a dedicated Windows folder for temporary screenshots, readable (read only) in the sandbox `allowRead`, emptied automatically (e.g. files older than 1 day); (b) a clipboard-to-file helper through `powershell.exe`, which needs WSL interop (off in the hardened WSL, correction 6); (c) the Claude desktop or web app when a screenshot matters. Risk to weigh: screenshots may show personal data or secrets, so the folder stays out of every repository and is cleaned often | kit | yes | 2026-12-19, session | kit (WSL setup and sandbox `allowRead`) | owner decides |
| P-015 | The owner wants to learn CI/CD: check the private study map for a course or module that covers it (e.g. GitHub Actions); if none does, add one to the study trail | kit | no | 2026-12-19, F0.5 session | kit (study map) | owner decides |
| P-016 | Study this repository's GitHub Actions workflows line by line with the tutor (`.github/workflows/ci.yml` first, then `security.yml`, `spec-ref.yml`, `workflows-lint.yml`): what each step does and which of the nine required checks of the `main` ruleset it produces | Study | no | 2026-12-19, F0.5 session | a tutor session (`docs/learning.md`) | owner decides |
| P-017 | Add a "Study" type to the pending-items template (something the owner wants to learn, tied to the project; it leaves when the study session is noted in `docs/learning.md`), as this project did for P-016 | kit | no | 2026-12-19, F0.5 session | kit (`template-projeto` `docs/pending.md`) | owner decides |
| P-018 | Update the knowledge base with the ECA Digital research done for F0.5 (official texts read on 2026-12-19): age assurance proportional to risk (Decree 12,880/2026 art. 24), self-declaration barred only for prohibited content, bets, loot boxes and social networks (Law art. 9 §1, Decree arts. 15–19, 23), the ANPD age assurance guide of 2026-12-09, adaptation deadline 2027-03-17 and enforcement from 2027-03-18; the "ECA Digital, art. 9" item of the pending research is answered (sources in the F0.5 ADR) | kit | yes | 2026-12-19, F0.5 session | kit (knowledge base B13, A19 and "Pending research") | owner decides |
| P-019 | Not verified in the F0.5 research (ADR 0004): the official text of Portaria MJSP 1,048/2025 (age rating) and whether it covers a plain website; the exact low, moderate and high risk criteria of the ANPD age assurance guide (December 2026); whether a forum counts as a "social network" (ECA Digital art. 2, III) and whether streaks or XP count as "rewards for time of use" (art. 17) | Not verified | no | 2026-12-19, F0.5 | a lawyer's review before okin.club or a product gains accounts; ADR 0004 | before the waitlist spec |
| P-020 | The owner wants the Okin logo on the "Under construction" page (2026-12-19). To settle in that page's spec: the source file (an SVG from the archived old landing, copied by the owner, never the old repository itself, ADR 0003), optimized and with width and height set (ADR 0005 performance rules), and its alt text in both languages. The logo stays all rights reserved (ADR 0001, README "License") | Pending decision | no | 2026-12-19, F0.8 session | spec of the "Under construction" page | before that spec |

<!-- Examples (not pending items; copy the format):
| P-000 | export route without a call limit | Security flaw | yes | YYYY-MM-DD, PR #12 | `src/server/export.ts` | 7 days |
| P-000 | reserved (security) | Security flaw | yes | YYYY-MM-DD | (private) | same day |
-->
