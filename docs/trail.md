# Project trail

The project steps in order, from "decide" to "launch". The `trail` skill reads this file to tell you where you are and what the next step is. So do the hooks `prompt-trilha` (a reminder on every message) and `trilha-gate` (asks before editing a file in a risk area).

## Risk areas

A file in these areas should only be changed with the items under "Requires" resolved; if one is missing, the hook asks first. In "Requires", `F1` = every fixed item of phase F1 and `F2.3` = only that item. Path patterns go between backticks, as a simple glob (`*` = any name, `**` = any folder), up to 20 per area. Edit freely.

| Area | Patterns | Requires |
|---|---|---|
| login | `**/auth/**`, `**/login/**`, `**/session*`, `**/password*`, `**/senha*`, `**/*auth*`, `**/*auth*/**`, `**/*password*/**`, `**/*session*/**` | F0.5 F0.6 F0.7 F1 F2.3 F2.5 F2.8 |
| migration | `**/migrations/**` | F1 F2.3 F2.4 |
| deploy | `vercel.json`, `wrangler.toml`, `.github/workflows/*deploy*` | F1.7 F2.2 F2.5 F2.9 |
| payment | `**/billing/**`, `**/payment*`, `**/checkout*`, `**/stripe*`, `**/*payment*/**`, `**/*billing*/**`, `**/subscription*`, `**/*subscription*/**`, `**/invoice*`, `**/refund*` | F3 F0.10 |
| email | `**/email*`, `**/mail*`, `**/*mail*/**` | F2.8 |

## Legend

Each item: ID · type · title — done when: the proof asked for — ref: kit reference (Axx/Bxx, in the `knowledge-base` skill).

**Markers:**
- `[ ]` open;
- `[x]` done, with the sub-item `proof:` (command output, link, file or PR);
- `[~]` skipped, with the sub-items `reason:`, `risk:` and `date:`;
- `[-]` does not apply, with the sub-item `reason:`.

**Types:**
- **fixed:** depends on the fixed items of the earlier phases and on the earlier fixed items of the same phase, besides the ones named in the title. Only with them resolved or with the skip recorded.
- **free:** free order, can be done earlier; the skill warns about the impact.

Every item says in "done when" the evidence that proves it is done. ADR = a record of a decision, in `docs/adr/`. MVP = the smallest version of the product that already solves the problem.

**Terms that show up in the items:**
- **ASVS:** OWASP's list of security checks; level 1 is the basics every app needs.
- **ZAP:** a program that scans the staging site looking for known flaws.
- **`pg_dump`:** a command that copies the whole Postgres database to a file.
- **k6:** a program that simulates many visitors at the same time (load test).
- **`security.txt`:** a file on the site that says how to tell you about a flaw.
- **Webhook:** a notice another service (e.g. payment) sends to your server.

**Where the reports go:** `docs/auditorias/` for the general audit (`audit` skill, F5.1); `docs/security/` for the security ones (ASVS, scan, provider checklists).

## F0 — Decide

- [x] F0.1 · fixed · Problem, audience and proposal — done when: sections Problem, Who it is for and Proposal in `docs/product.md` — ref: —
  - proof: `docs/product.md`, sections Problem, Who it is for and Proposal, approved by the owner in the session (2026-12-18)
- [x] F0.2 · fixed · MVP scope and what stays out — done when: sections MVP and Out of the MVP in `docs/product.md` — ref: —
  - proof: `docs/product.md`, sections MVP and Out of the MVP, approved by the owner in the session (2026-12-18)
- [ ] F0.3 · free · Name and trademark search — done when: INPI search noted — ref: A21
- [x] F0.4 · fixed · Visibility and license — done when: ADR `0001-visibility-and-license.md` accepted — ref: A22, A18
  - proof: `docs/adr/0001-visibility-and-license.md` accepted (public, MIT; brand and content reserved), `LICENSE` and the README "License" section (2026-12-18); settings checklist applied by the owner and the `main` ruleset checked through the API (2026-12-19)
- [x] F0.5 · fixed · Minimum age and ECA Digital — done when: ADR (game, feed or gamification: see also the pending research on age rating) — ref: A19, B13
  - proof: `docs/adr/0004-minimum-age-and-eca-digital.md` accepted by the owner (13 and over, no age data collected, most protective defaults), from official texts read on 2026-12-19; `docs/privacy.md` "Children and teenagers" updated; what was not verified is P-019 (2026-12-19)
- [x] F0.6 · fixed · Personal data, purpose and legal basis — done when: `docs/privacy.md` filled in — ref: B13
  - proof: `docs/privacy.md` filled in and approved by the owner: inventory (hosting logs; waitlist email and confirmation time), providers (Vercel, Resend, Formspree until it is deleted), rights through `privacy@okin.club`, no cookies or analytics in the MVP, and "When to update this file" (2026-12-19)
- [-] F0.7 · fixed · Own login or Okin ID — done when: ADR — ref: B02, A22
  - reason: okin.club has no login in the MVP; the hub lives on `app.okin.club` and login is the Okin ID, each in its own repository (P-003). Revisit if okin.club ever gains an account or a form behind login (owner, 2026-12-19)
- [x] F0.8 · fixed · Stack and architecture, including whether the API is separate — done when: `docs/architecture.md` + ADR — ref: A02, A04, A22, A24, A25
  - proof: `docs/adr/0005-stack-and-architecture.md` accepted by the owner (Next.js 16 static first on Vercel Hobby; no API of its own; no database in MVP steps 1 and 2; Resend from step 3; performance targets) and `docs/architecture.md` filled in (Product, Stack, Performance, data flow, Glossary) (2026-12-19)
- [ ] F0.9 · free · Estimated monthly cost and spending limit — done when: costs and spending limit noted in `docs/architecture.md` — ref: A10, A15
- [ ] F0.10 · free · If you will charge: company and payment method — done when: ADR — ref: A21
- [ ] F0.11 · free · Competitors and proof of interest — done when: 3 to 5 competitors, the 3 most common complaints in their reviews and one proof of interest (5 conversations or waitlist sign-ups) noted in `docs/product.md` (`product` skill) — ref: A21

## F1 — Foundation

- [x] F1.1 · fixed · Repository created from the template — done when: link — ref: A07, B09
  - proof: https://github.com/eaeniko/okin-club (public, MIT, created 2026-12-18); first commit `e8ac3ee` "chore: start from the project template" copies the kit's `template-projeto`, which is a local folder, not a GitHub template, so GitHub shows no template link (2026-12-20)
- [x] F1.2 · fixed · Environment: WSL, Node from `.node-version`, pnpm from `packageManager` — done when: `node -v` / `pnpm -v` — ref: A01
  - proof: WSL2 (Ubuntu 26.04 LTS); `node -v` → v26.13.1 (mise, matches `.node-version` 26); `pnpm -v` → 11.28.12 before `package.json` existed; F1.3 pins `packageManager` and its proof shows pnpm switching to that version (2026-12-20)
- [x] F1.3 · fixed · Stack installed with versions checked in the registry — done when: lockfile + versions and dates — ref: A02, B08
  - proof: `pnpm-lock.yaml` committed; generator `create-next-app` 16.5.1 (2026-12-07) run with `--empty --ts --tailwind --eslint --app --src-dir --skip-install --no-react-compiler --no-cache-components --no-agent-feedback` in a folder outside the repository. Exact versions, each checked with `npm view` on 2026-12-20: `next` 16.5.2 (2026-12-15, security release, 7-day exception P-021), `react`/`react-dom` 19.3.1 (2026-10-14), `typescript` 6.0.3 (2026-04-16; typescript-eslint supports `<6.1.0`, so not 7.x), `eslint` 10.17.0 (2026-12-11), `eslint-config-next` 16.5.1 (2026-12-07), `tailwindcss` and `@tailwindcss/turbopack` 4.3.5 (2026-11-06), `@types/node` 26.6.12 (2026-12-10), `@types/react` 19.3.3 (2026-11-25), `@types/react-dom` 19.3.0 (2026-09-09); `packageManager` pnpm 11.29.1 (2026-12-10, security fixes), and `pnpm -v` in this folder → 11.29.1. `pnpm install` → 345 packages, trust policy refused `eslint-import-resolver-typescript` 3.10.1 (published without the provenance that 4.3.2 already had) and kept 3.10.0, so never add 3.10.1 to `trustPolicyExclude`; `next` 16.5.2, its `@next/swc-*` binaries and the new transitive `@next/safe-image-optimization` 0.0.5 (2026-11-30) were published by GitHub Actions with SLSA provenance; `pnpm audit --prod --audit-level high` and `pnpm audit --audit-level high` (development packages included) → no known vulnerabilities; `pnpm build` → `/` and `/_not-found` prerendered as static (2026-12-20)
- [x] F1.4 · fixed · Folder structure described in the project's `AGENTS.md` — done when: "Structure" section of the project's `AGENTS.md` filled in — ref: A03
  - proof: `AGENTS.md`, "Structure", first item: where each kind of new file goes (routes, feature areas, shared `lib`/`components/ui`/`server`, `env.ts`, tests) and the import direction; the folder tree in `docs/architecture.md`, "Structure", with the folders that do not exist yet marked "later"; `node scripts/check-constitution.mjs` → "Constitution: ok (3 glossary terms)" (2026-12-20)
- [x] F1.5 · fixed · Lint, formatting and type checking running — done when: output of `lint`, `typecheck`, `lint:dead`, `lint:dup` and `scripts/check-constitution.mjs`, with the A05 convention rules on — ref: A05
  - proof: `pnpm lint` (`eslint . --max-warnings 0`) → no problems; `pnpm typecheck` (`next typegen && tsc --noEmit`, with `noUncheckedIndexedAccess`, `noImplicitOverride` and `noFallthroughCasesInSwitch`) → types generated, no errors; `pnpm lint:dead` (knip 6.56.0) → no issues; `pnpm lint:dup` (jscpd 5.4.3) → 0 clones; `pnpm format:check` (Prettier 3.10.2, allowlist in `.prettierignore`) → all matched files formatted; `node scripts/check-constitution.mjs` → ok (3 glossary terms); `pnpm build` → `/` and `/_not-found` static. A05 rules on in `eslint.config.mjs`: typescript-eslint 8.75.0 `strictTypeChecked`, the full jsx-a11y recommended set, sonarjs 4.2.3 recommended (four regex rules off for the kit's `scripts/check-constitution.mjs`, P-024), the constitution limits as errors, naming, ASCII-only names, magic numbers in `.ts`, `import/no-cycle` and the layer and feature boundaries with `import/no-restricted-paths`. Each rule was shown to fire on temporary probe files (deleted afterwards): 14 errors, from the boundaries to an empty `catch`. knip was shown to flag an unused file. New packages checked in the registry first (7+ days, license, no install scripts) and installed with the owner's ok. Security and quality reviews of F1.4–F1.6: 0 blocking; their findings applied (format check in CI and pre-push, boundaries independent of the folder ESLint runs from, `.worktrees/` ignored) or recorded (P-026) (2026-12-20)
- [x] F1.6 · fixed · Tests set up with 1 passing test — done when: output — ref: A06
  - proof: `pnpm test` (`vitest run`, Vitest 5.1.2) → "Test Files 1 passed (1), Tests 1 passed (1)": `src/app/page.test.tsx` renders the home page with Testing Library 16.3.3 in jsdom 31.3.0 and checks the text of the main landmark. Before the test existed, `pnpm test` failed with "No test files found"; with the page text changed on purpose the test failed ("expected 'Hello there!' to be 'Hello world!'") and passed again with the file restored; a temporary test showed the `@/` alias resolving through Vite 8's `resolve.tsconfigPaths` (deleted afterwards). `vitest.config.ts` has two projects (`node` for `.test.ts`, `dom` for `.test.tsx`) and `tests/setup-dom.ts` unmounts after each test. `sh scripts/run-scripts.sh lint lint:dead lint:dup typecheck test optional:build` (CI's order) → exit 0, both routes static (2026-12-20)
- [x] F1.7 · fixed · Green CI on the first PR — done when: link to the run — ref: A08
  - proof: `ci` run https://github.com/eaeniko/okin-club/actions/runs/50664741191 (success, head `5677807`) on PR #11 (https://github.com/eaeniko/okin-club/pull/11), merged 2026-12-20 18:43 UTC with every check passing: the nine required ones (ci, gitleaks, dependencies, semgrep, actionlint, zizmor, spec-ref, pr-title, pr-commits) plus docs-drift, backend-declared, CodeQL and Vercel (2026-12-20)
- [x] F1.8 · fixed · lefthook + gitleaks active — done when: `lefthook run pre-commit` — ref: B08, B09
  - proof: `.git/hooks/pre-commit`, `commit-msg` and `pre-push` installed by lefthook 2.2.2. `lefthook run pre-commit` (gitleaks 8.30.1): a staged clean file → "no leaks found", exit 0; a staged file holding a randomly generated fake GitHub token → "leaks found: 1", rule `github-pat`, secret redacted, exit 1; the probe file was unstaged and deleted. The pre-commit and commit-msg hooks also ran on every commit of PR #11 (2026-12-20)
- [x] F1.9 · fixed · Project's `AGENTS.md` with learning mode and commands — done when: `Learning mode:` line and "Commands" section filled in in the project's `AGENTS.md` — ref: A16
  - proof: `AGENTS.md` has `Learning mode: product`, the "Commands" section filled in (F1.5) and, since this item, the project's name, its one-sentence purpose and its stack in place of the template placeholders (2026-12-20)
- [~] F1.10 · fixed · Critical accounts protected — done when: `~/Projects/Okin-Club/docs/contas-criticas.md` reviewed (2FA, recovery codes, password manager), with the date (written in a session opened in `~/Projects/Okin-Club`, or by the user by hand: a project session cannot write there); a new account goes into the table on the day it is created (outside the Okin root folder: an equivalent list in the password manager) — ref: B09, A24
  - reason: the owner keeps the critical-accounts inventory as a secure note in the password manager instead of a plain-text `contas-criticas.md` (owner's decision, 2026-12-20) and fills it in bit by bit; F2.1 to F2.5 only touch documentation and need no account change
  - risk: reserved (security)
  - date: 2026-12-20; come back before 2027-01-20. Proof then: "inventory in the password manager reviewed on <date>", given by the owner (the AI never reads the note)
- [ ] F1.11 · free · Visual identity and tokens — done when: `DESIGN.md` with colors, typography, spacing and base components — ref: A13

## F2 — Infra

- [x] F2.1 · fixed · Domain and URLs per environment — done when: URLs of each environment noted in `docs/architecture.md` — ref: A10, B07, A24
  - proof: `docs/architecture.md`, "Operations": the table of environments with the URL of each. Checked with `curl`: `https://okin.club/` → 200 with `strict-transport-security`; `https://okin.club/ads.txt` → 200, `text/plain`, the AdSense line; a branch preview URL → 302 to the Vercel login. The project's domain list (Vercel dashboard, read by the owner) has `okinclub.com.br`, `www.okinclub.com.br` and the Vercel project domain redirecting to `okin.club` with 308; `www.okin.club` → 307 from a rule outside that list (P-027) (2026-12-20)
- [x] F2.2 · fixed · Environments: local, staging, production — done when: the 3 environments listed in `docs/architecture.md`, with the URL of each — ref: A10, A24
  - proof: `docs/architecture.md`, "Operations": local (`http://localhost:3000`), preview as the staging (one protected Vercel deployment per pull request, ADR 0005; custom environments are Vercel Pro only) and production (`https://okin.club`) (2026-12-20)
- [-] F2.3 · fixed · Database per environment with versioned migrations — done when: migration running locally and in staging (command output) — ref: A09, A24
  - reason: no database in MVP steps 1 and 2 (ADR 0005). If the waitlist spec (MVP step 3) adds one, this item goes back to `[ ]` before its first migration
- [-] F2.4 · fixed · Database backup restored in a test — done when: date + runbook + encrypted copy outside the provider (date of the last pg_dump) — ref: B14
  - reason: no database in MVP steps 1 and 2 (ADR 0005). It goes back to `[ ]` together with F2.3
- [x] F2.5 · fixed · Secrets in the platform vault and `.env.example` up to date — done when: gitleaks clean on the repository and `.env.example` with every variable — ref: B05
  - proof: `gitleaks git --redact --log-opts="--all"` (gitleaks 8.30.1, default rules, no `.gitleaks.toml` or `.gitleaksignore`) → "50 commits scanned", "no leaks found", exit 0: every non-merge commit of every branch. No tracked file outside `docs/` reads an environment variable (no `process.env` or `import.meta.env`; `src/env.ts` does not exist yet) and no workflow reads a secret or a variable (no `secrets.`, `vars.` or `github.token`), so the platform vault holds nothing today and `.env.example` keeps only the template's commented examples. The first variable goes into `src/env.ts`, `.env.example` and the vault in the same pull request (2026-12-20)
- [x] F2.6 · fixed · "Hello world" deploy to staging and production — done when: links — ref: A10
  - proof: the "Under construction" page (spec 001). Staging: the preview of PR #16, check "Vercel: Deployment has completed" (https://github.com/eaeniko/okin-club/pull/16). Production: GitHub "Production" deployments of `24366ce` (PR #16) and `c8e80e0` (PR #17), both on 2026-12-21; https://okin.club/ and https://okin.club/pt → 200 with `curl` (2026-12-21)
- [~] F2.7 · fixed · Error and downtime monitoring — done when: test alert received (error and site down) — ref: A11
  - reason: the owner sees no point in monitoring the "Under construction" page and leaves it for when the landing is ready
  - risk: if okin.club goes down or opens broken before then, nobody is warned; the owner finds out by chance or from a visitor
  - date: 2026-12-21; come back with the landing (MVP step 2)
- [~] F2.8 · fixed · Email domain verified (SPF, DKIM, DMARC) — done when: SPF, DKIM and DMARC verified in the email provider's dashboard (link or screenshot) — ref: A15, A25
  - reason: `okin.club` itself, which sends through Google Workspace, is done (2026-12-21): SPF and DMARC (`p=quarantine`) answer in two public resolvers, and a real message arrived with SPF, DKIM and DMARC as `pass` (sent while DMARC was still `p=none`). What waits for the waitlist (MVP step 3) is the sending domain of the site, `mail.okin.club` on Resend: nothing sends from it yet
  - risk: none for the visitor while the site sends no email; F5.6 cannot collect an email before this item is closed
  - date: 2026-12-21; come back in the waitlist spec, with `mail.okin.club` verified in the Resend dashboard
- [ ] F2.9 · fixed · Minimum hosting configuration — done when: 2FA with an app and a passkey on the account; previews protected (curl on a preview URL → 401 or login); variables as Secret; Bot Protection and AI Bots decided; the firewall rules noted in `docs/system/hosting.md` — ref: A24, B07, B17

## F3 — Identity and data

- [ ] F3.1 · fixed · User model (UUID, unique and verified email) — done when: users table migration + test "duplicate email is refused" passing — ref: A09, B02
- [ ] F3.2 · fixed · Login (a library, or an exception in an ADR) — done when: login tests passing (right, wrong, locked account) — ref: B02
- [ ] F3.3 · fixed · Authorization with negative tests (401, 403, another user) — done when: negative tests 401, 403 and "another user" passing — ref: B03, A06
- [ ] F3.4 · fixed · Activation and "forgot password" emails — done when: activation and "forgot password" emails received in staging — ref: B02, A15, A25
- [ ] F3.5 · fixed · Privacy policy and terms published — done when: privacy and terms pages published (links) — ref: B13, A21
- [ ] F3.6 · fixed · Delete and export the account — done when: delete-account and export-data tests passing — ref: B13
- [ ] F3.7 · fixed · Permissions record filled in — done when: `docs/system/permissions.md` with everything that was granted — ref: B03, B09
- [ ] F3.8 · fixed · Age rules applied (ADR of F0.5) — done when: age rules test passing — ref: A19, B13
- [ ] F3.9 · fixed · System threat model — done when: `docs/system/threats.md` with what to protect, who attacks, data flow and the threat table — ref: B01, B17
- [ ] F3.10 · fixed · Class of each route (public, with key, logged in, server only) — done when: `docs/system/routes.md` with the class of each route and Server Action, a test that fails on a route without a class and a refusal test on each non-public route — ref: B03, B17
- [ ] F3.11 · fixed · Security events recorded — done when: a test that login, failed login, password and email change, role change, export and deletion create a record kept for 30 days or more, in the database or in an external log (the Vercel log lasts 1 h on Hobby) — ref: B14, A11

## F4 — Product

- [ ] F4.1 · fixed · MVP features listed, one spec per feature — done when: `specs/README.md` with one spec per MVP feature — ref: A16, A17
- [ ] F4.2 · free · Screens and visual prototypes without data — done when: screens approved by you (links or screenshots) — ref: A13
- [ ] F4.3 · free · First use — done when: path from sign-up to first value described in `docs/product.md` and empty state designed — ref: A13

<!-- add F4.4+ per feature -->

## F5 — Pre-launch

- [ ] F5.1 · fixed · Audit and reviewers with no high finding left — done when: report in `docs/auditorias/` with no high finding — ref: B15, B16
- [ ] F5.2 · fixed · Abuse limits (login, sign-up, sending) — done when: limit tests (login, sign-up, sending) passing — ref: B06
- [ ] F5.3 · fixed · Moderation and reporting, if there is user content (otherwise `[-]`) — done when: report and removal flow tested (or `[-]` with reason) — ref: A19, B13
- [ ] F5.4 · free · Basic accessibility and performance — done when: axe/Lighthouse with no serious error on the main screens; if there is promotion, load test (k6) in staging noted — ref: A13, A12
- [ ] F5.5 · fixed · Runbooks reviewed — done when: runbooks read and updated (date at the top of each) + 1 timed drill of a leaked key and 1 of leaked data, with the draft of the notice to the ANPD and to users (date and time) — ref: B14
- [ ] F5.6 · free · Landing page and waitlist (if it collects email, F3.5 and F2.8 before publishing) — done when: landing page published; if it collects email, F3.5 and F2.8 resolved — ref: A13, B13, A25
- [ ] F5.7 · free · User documentation — done when: `docs/user/` with "Getting started" and frequently asked questions, linked from the app or the landing page — ref: A16
- [ ] F5.8 · fixed · ASVS level 1 checklist adapted — done when: B01 checklist filled in in `docs/security/asvs-YYYY-MM.md`, with no open item — ref: B01
- [ ] F5.9 · fixed · Scan and light penetration test in staging — done when: ZAP baseline report, headers checked and `docs/security/pentest-YYYY-MM.md` — ref: B16
- [ ] F5.10 · fixed · SECURITY.md and security.txt live — done when: `/.well-known/security.txt` answers with Contact and Expires — ref: B16
- [ ] F5.11 · fixed · Providers' production checklists — done when: official checklists of the hosting, the database and the payment provider noted in `docs/security/`, and `contas-criticas.md` reviewed with the accounts created after F1.10 — ref: A24, B07
- [ ] F5.12 · fixed · Support and status — done when: support email with a response time, status page and incident notice template in `docs/user/` — ref: A11, B14
- [ ] F5.13 · fixed · Security advisories and fix deadlines — done when: subscribed to GitHub security advisories (Dependabot alerts and "Watch → Security alerts") for the framework, login and database, and deadlines noted in `SECURITY.md` (critical and already exploited: same day; high: 7 days; others: 30) — ref: B08, B14
- [ ] F5.14 · free · Test with people — done when: 3 to 5 people used it without help and the notes are in `docs/product.md` — ref: A13
- [ ] F5.15 · fixed · Security pending items cleared (last item of F5) — done when: checked on the day: no open item with "Security? yes" in `docs/pending.md`, of any type, and no open high threat in `docs/system/threats.md` — ref: B01

## F6 — Launch

- [ ] F6.1 · fixed · Open access in waves (waitlist → invites) — done when: first wave of invites sent (date and number) — ref: A15, A25
- [ ] F6.2 · fixed · Watch errors and costs in the first week — done when: summary of errors and costs of the first week noted — ref: A11, A10
- [ ] F6.3 · free · Feedback channel — done when: link to the feedback channel on the landing page and in the app — ref: A16
- [ ] F6.4 · free · Announcement and roadmap — done when: launch week done (`build-in-public` skill) and the product's items in the `okin` `roadmap.json` — ref: A22

## F7 — Afterwards

- [ ] F7.1 · free · Anonymous metrics by default — done when: what is measured listed in `docs/privacy.md` — ref: A15, B13, A26
- [ ] F7.2 · free · Support and plans — done when: support link or plans page live; ads, sales or affiliates → F7.8 first (the Vercel free plan is non-commercial only) — ref: A21, A23
- [ ] F7.3 · free · Open the code, if the ADR of F0.4 decides so — done when: ADR of F0.4 fulfilled and public repository with the B09 protections — ref: A22, B09
- [ ] F7.4 · free · Next features (back to F4 with a spec) — done when: new feature with a spec in `specs/` — ref: —
- [ ] F7.5 · free · Launch retro — done when: what went well, what broke and what changes, noted in the journal — ref: —
- [ ] F7.6 · fixed · Monthly maintenance and security routine — done when: first round noted (dependencies, access, backup restored, costs, pending items) — ref: B08, B14
- [ ] F7.7 · free · External security review, when there is revenue or sensitive data — done when: report of a hired penetration test or of a second independent reviewer — ref: B16
- [ ] F7.8 · free · Billing ready, before charging anything (otherwise `[-]`) — done when: paid hosting plan, company opened, payment webhook tested, invoice, 7-day refund, terms updated and price range with the reason for each plan (`product` skill) — ref: A15, A21, A24
