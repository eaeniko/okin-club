# Handoff

Last updated: 2026-12-21, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- **Spec 001, the "Under construction" page, is live on okin.club** since 2026-12-21 (PR #16, merge commit
  `24366ce`): English at `/`, Portuguese at `/pt`. How it works today: `docs/system/site.md`.
- Checked on the live site right after the merge: status and redirects of every address, the security
  headers, `ads.txt`, and both pages in Chromium with no console error, no cookie and no outside request.
- Lighthouse on mobile: 100 in the four categories, LCP 0.9 s (spec, "Changes after approval").
- Owner's check on an Android phone: pause, app links and tab icon fine; the link preview shows on WhatsApp
  and Instagram. iPhone, Firefox and screen reader not tested (P-036).
- What the reviews left open: P-033 to P-036; from Lighthouse, P-037.
- The Discord invite on the page never expires (owner, 2026-12-21).
- **F2.6 is done**: preview of PR #16 and the production deployments of 2026-12-21 (proof in `docs/trail.md`).
- **F2.7 (monitoring) is skipped until the landing** (owner, 2026-12-21; reason and risk in `docs/trail.md`). The options
  compared: UptimeRobot recommended (outside the site, Discord alerts, looks for a text on the page), Better
  Stack, Sentry (only with code of ours on a server). The public status page is P-038.
- **F2.8 (email domain): the Google Workspace part is done** (SPF, DKIM and DMARC `p=quarantine` on `okin.club`); the
  Resend part waits for the waitlist (reason and date in `docs/trail.md`).
- `www.okin.club` redirects with 308 (P-027 closed); the DNS stays on Vercel (ADR 0006, P-028 closed).
- **F2.9 (hosting) is almost done** (`docs/system/hosting.md`): account, previews and Bot Protection (Log) are set.
  Missing: the "Scanning" firewall rule, and AI Bots published as Log or Deny (turned on in the dashboard, not in
  the active configuration yet). Hobby has both; only the AI part of a custom rule asks for Pro.
- Branch `chore/f2-9-hosting`. Documentation only. The owner paused here on 2026-12-21.

## Next step
1. Owner: push and merge `chore/f2-9-hosting` ("PR command" below).
2. **Spec 002, the landing (MVP step 2)**, starting with brainstorming (no code before the owner approves the spec).
   It needs P-004 (the design vocabulary) decided first, and takes in P-033, P-034, P-036, P-037, F2.7 and P-038.
   It does not wait for the items below.
3. F2.9: open the firewall screen with the owner (project → Firewall → ⋯ → Configure → Add New → Rule; a change
   only counts after "Publish"), create "Scanning" and publish the AI Bots choice; then close F2.9.
4. From 2026-12-23: P-021 (empty `minimumReleaseAgeExclude`), in its own pull request, and the review of
   Dependabot's PR #19.
5. F1.10 before 2027-01-20.

## PR command
From a separate terminal, in the project folder. Documentation only: nothing changes on okin.club.

```
git push -u origin chore/f2-9-hosting && gh pr create --repo eaeniko/okin-club --base main --head chore/f2-9-hosting --title "docs: record the hosting protections and the handoff" --body $'Spec: mini\n\nBack-end: does not touch\n\nDocumentation only: docs/system/hosting.md filled in with what is set today (F2.9 stays open), the journal and the handoff. On okin.club after this merge: nothing changes.' && sleep 20; gh pr checks chore/f2-9-hosting --repo eaeniko/okin-club --watch; gh pr checks chore/f2-9-hosting --repo eaeniko/okin-club --json name,bucket --jq '. as $c | ($c | length > 0) and ($c | all(.bucket == "pass" or .bucket == "skipping")) and ($c | any(.name == "ci"))' | grep -qx true && gh pr merge chore/f2-9-hosting --repo eaeniko/okin-club --merge --delete-branch
```

## How the owner wants PR commands
Ready to paste, **one single line**, with the branch name (never a `<number>` placeholder): push,
`gh pr create`, `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;`, then the
`--json name,bucket` filter (below) piped to `grep -qx true && gh pr merge <branch> --repo
eaeniko/okin-club --merge --delete-branch`. Once the ruleset and "Allow auto-merge" are on,
`gh pr merge <branch> --repo eaeniko/okin-club --merge --auto --delete-branch` does the same natively.
The `Vercel` exception left the filter with spec 001: every check has to pass.
A pull request that changes the site: no automatic merge; the owner opens the preview first.

```
gh pr checks <branch> --repo eaeniko/okin-club --json name,bucket --jq '. as $c | ($c | length > 0) and ($c | all(.bucket == "pass" or .bucket == "skipping")) and ($c | any(.name == "ci"))'
```

## Open decisions
- P-021 (from 2026-12-23); P-035 (contact in `SECURITY.md`, before F5.10).
- P-024 is marked "Security? yes" and described in a public file. The security reviewer suggested the
  owner choose between "Security? no" (the script only reads the repository's own files; a fork PR can
  already run any code in CI through its own tests) and "reserved (security)". Left as it is until the
  owner decides.
- F1.11 (visual identity) stays open: `DESIGN.md` has only what this page uses, and P-004 (one vocabulary
  for every product) comes first.
- Older: P-003, P-010, P-007, P-009.

## Left on purpose
- The jsdom setup for component tests (`vitest.config.ts`, `tests/setup-dom.ts`, Testing Library) has no test
  using it since the placeholder page left; the next interactive component does.
- The README top: README "First steps" step 5.
- `eslint-config-next` at 16.5.1 while `next` is at 16.5.2: aligned in P-021.

## Do not
- Roll back, promote or deploy from the AI session: production changes only by the owner's hand.
  The owner chose not to roll back on 2026-12-20; if that changes, the runbook has the steps.
- Prepare a PR body for a change to the site without saying what changes on okin.club after the merge.
- Go back to `pnpm audit --prod`, or add `continue-on-error` to the audit, when a high advisory in a
  development package blocks CI. If its fix is younger than 7 days: an exact-version
  `minimumReleaseAgeExclude` exception with the reason in the PR (as for `next@16.5.2`).
- Widen `.prettierignore` to Markdown (it would re-align every table in `docs/`), or turn sonarjs off
  for more than the four P-024 rules.
- Fix `scripts/check-constitution.mjs` here: it is the kit's (P-024).
- Add a placeholder script or turn a check off to get CI or a hook to pass.
- Widen `minimumReleaseAgeExclude` beyond exact versions, add `eslint-import-resolver-typescript@3.10.1`
  to `trustPolicyExclude`, or turn off `trustPolicy` or `strictDepBuilds` to get an install through.
- Commit or publish `.next/`: it holds the build's preview and Server Action keys.
- Add an API, an i18n library or a database "for later" (ADR 0005 names the trigger for each).
- Load a third-party script, a font CDN or an embed on any page (ADR 0005, `docs/privacy.md`).
- Push, open a pull request, merge or change repository settings from inside the AI session.
- Offer a "post do dia": the owner writes one weekly post about Okin, from a session at the projects
  root.
- Stage `.env.example` or the untracked dotfiles and `.claude/` folders the sandbox shows as
  placeholders: stage files by name.

## Sandbox notes for the next AI session
- pnpm refuses to run if its store path differs from the one `node_modules` was linked from
  (`ERR_PNPM_UNEXPECTED_STORE`). Read `storeDir` in `node_modules/.modules.yaml` (this session:
  `/tmp/claude-1000/pnpm/store/v11`) and set `pnpm_config_store_dir` to its parent
  (`$TMPDIR/pnpm/store`), with `pnpm_config_cache_dir`, `pnpm_config_global_dir` and `PNPM_HOME` under
  `$TMPDIR/pnpm/`. If the store was emptied, pnpm downloads again (only `registry.npmjs.org` is needed).
  The owner can also run `pnpm install --frozen-lockfile` with the `!` prefix.
- Set `NEXT_TELEMETRY_DISABLED=1` on `next` commands.
- `git diff` without a path fails in the sandbox on the `.env.example` placeholder ("unsupported file
  type"): pass paths (`git diff -- docs AGENTS.md`).
- `prettier --check .` fails inside the sandbox only if the allowlist in `.prettierignore` is removed:
  the sandbox's placeholder dotfiles at the root cannot be read.
- Typed ESLint rules only see files on disk: to prove a rule fires, write a probe file under `src/`,
  lint it and delete it (`rm` of single files; `rm -rf` is refused by a guard hook).
- A global post-edit hook runs Prettier and ESLint on every file the AI edits.
- lefthook cannot re-sync `.git/hooks` inside the sandbox ("read-only file system"); the installed
  hooks still run. `lefthook run pre-commit` with nothing staged only says "skip": stage a file to test.
- The auto mode check refuses reading `~/.claude/projects`, the Claude settings files and the projects
  root outside this repository.

## Resume line
Read `docs/handoff.md`; check that `chore/f2-9-hosting` is merged, then start spec 002 (the landing) with brainstorming, deciding P-004 first.
