# Handoff

Last updated: 2026-12-22, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- **Spec 002, the landing (MVP step 2), is built** on branch `feat/002-landing-page`, in local commits: the 15 tasks of
  `specs/002-landing/plan.md`, then the five reviews (quality, front-ux, security, infrastructure, privacy) with their
  findings fixed or noted in `docs/pending.md`. okin.club did not change.
- How the site works today: `docs/system/site.md`, `products.md`, `effects.md`, `roadmap.md`, `news.md`.
- **Not proven yet:** the build and the security policy on Vercel; WebKit (Safari's engine), which only starts in CI; a
  real phone, a screen reader and Lighthouse (P-033, P-036, AC-26).
- F2.9 is still open: only the "Scanning" firewall rule is missing (`docs/system/hosting.md`).
- P-004 is decided; its ADR goes to the root folder: the AI prepares it, the owner saves it.

## Next step
1. Owner: see the landing on the machine (`pnpm build && pnpm start`, then `http://localhost:3000`) and go through P-049.
2. Pull request #24 (branch `feat/002-landing`) gives way to a new one from `feat/002-landing-page`: same files, commits
   without the Claude line (P-054). The Vercel build passed; the findings of CodeQL, Semgrep and WebKit are fixed.
3. Owner: on the preview, the 2-minute check of `docs/runbooks/deploy-and-rollback.md`, the phone list of P-036 and
   Lighthouse on `/` and `/pt` (AC-26).
4. Merge: automatic once every check passes (owner, 2026-12-22, for this pull request: a landing with no login or data,
   easy to correct). Then the 2-minute check on okin.club, before any other merge.
5. After it is live: the monitor (F2.7), the status page (P-038), the privacy
   notice (P-051), and the order of the later rounds (P-048).
6. F2.9: create the "Scanning" rule with the owner, then close the item with its proof.
7. From 2026-12-23: P-021 (empty `minimumReleaseAgeExclude`), in its own pull request, and Dependabot's PR #19.
   F1.10 before 2027-01-20.
8. For a session opened in the root folder (owner): the P-004 ADR, the P-007 change, the AI principle ADR (P-044), the
   product ideas P-042 and P-043, and P-045 and P-046 for the LIT.

## Push command
From a separate terminal, in the project folder. It makes a preview; okin.club does not change.

```
git push -u origin feat/002-landing-page
```

## How the owner wants PR commands
Ready to paste, **one single line**, with the branch name (never a `<number>` placeholder): push,
`gh pr create`, `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;`, then the
`--json name,bucket` filter (below) piped to `grep -qx true && gh pr merge <branch> --repo
eaeniko/okin-club --merge --delete-branch`. Once the ruleset and "Allow auto-merge" are on,
`gh pr merge <branch> --repo eaeniko/okin-club --merge --auto --delete-branch` does the same natively.
Every check has to pass. A pull request that changes the site: no automatic merge; the owner opens the
preview first.

```
gh pr checks <branch> --repo eaeniko/okin-club --json name,bucket --jq '. as $c | ($c | length > 0) and ($c | all(.bucket == "pass" or .bucket == "skipping")) and ($c | any(.name == "ci"))'
```

## Open decisions
- P-049: the choices accepted in advance, plus what the AI chose while building. The Ko-fi address is missing.
- P-051 (privacy notice), P-052 (Discord server's rules), P-053 (turn off Vercel Web Analytics).
- P-047 (donation links on the Hobby plan): risk accepted by the owner, move to Pro expected soon.
- P-044 (A or B first), P-045 (names of the modes), P-046 (minimum age per app), P-048 (order of the later rounds).
- P-021 (from 2026-12-23); P-035 (contact in `SECURITY.md`, before F5.10).
- P-024 is marked "Security? yes" and described in a public file; the owner chooses between "Security?
  no" and "reserved (security)". Left as it is until then.
- F1.11 (visual identity): `DESIGN.md` grew with spec 002; close it with the owner after P-049.
- Older: P-003, P-010, P-007, P-009.

## Left on purpose
- The README top: README "First steps" step 5.
- `eslint-config-next` at 16.5.1 while `next` is at 16.5.2: aligned in P-021.

## Do not
- Copy content from the private repositories (the LIT design doc, the old site) into this public
  repository without the owner's ok in the current message.
- Show a price, a paid plan, an ad or a loot box on okin.club (ADR 0004, ADR 0005, P-047).
- Load a third-party script, a font CDN or an embed on any page, donation widgets included (ADR 0005,
  `docs/privacy.md`).
- Recreate a specific existing game in the minigame: the mechanic may be a genre's, the game is ours.
- Roll back, promote or deploy from the AI session: production changes only by the owner's hand.
- Prepare a PR body for a change to the site without saying what changes on okin.club after the merge.
- Go back to `pnpm audit --prod`, or add `continue-on-error` to the audit, when a high advisory in a
  development package blocks CI. If its fix is younger than 7 days: an exact-version
  `minimumReleaseAgeExclude` exception with the reason in the PR.
- Widen `.prettierignore` to Markdown, or turn sonarjs off for more than the four P-024 rules.
- Fix `scripts/check-constitution.mjs` here: it is the kit's (P-024).
- Add a placeholder script or turn a check off to get CI or a hook to pass.
- Widen `minimumReleaseAgeExclude` beyond exact versions, add `eslint-import-resolver-typescript@3.10.1`
  to `trustPolicyExclude`, or turn off `trustPolicy` or `strictDepBuilds` to get an install through.
- Commit or publish `.next/`: it holds the build's preview and Server Action keys.
- Add an API, an i18n library or a database "for later" (ADR 0005 names the trigger for each).
- Push, open a pull request, merge or change repository settings from inside the AI session.
- Offer a "post do dia": the owner writes one weekly post about Okin, from a session at the projects
  root.
- Stage `.env.example` or the untracked dotfiles and `.claude/` folders the sandbox shows as
  placeholders: stage files by name.

## Sandbox notes for the next AI session
- pnpm refuses to run if its store path differs from the one `node_modules` was linked from
  (`ERR_PNPM_UNEXPECTED_STORE`). Read `storeDir` in `node_modules/.modules.yaml` and set
  `pnpm_config_store_dir` to its parent (`$TMPDIR/pnpm/store`), with `pnpm_config_cache_dir`,
  `pnpm_config_global_dir` and `PNPM_HOME` under `$TMPDIR/pnpm/`. The owner can also run
  `pnpm install --frozen-lockfile` with the `!` prefix.
- Set `NEXT_TELEMETRY_DISABLED=1` on `next` commands.
- `git diff` without a path fails in the sandbox on the `.env.example` placeholder: pass paths.
- Typed ESLint rules only see files on disk: to prove a rule fires, write a probe file under `src/`,
  lint it and delete it (`rm` of single files; `rm -rf` is refused by a guard hook).
- A global post-edit hook runs Prettier and ESLint on every file the AI edits.
- lefthook cannot re-sync `.git/hooks` inside the sandbox; the installed hooks still run.
- The shell cannot read `~/.claude/projects` or the projects root outside this repository; the file
  tools read only the working folders. Private repositories: `gh` needs `api.github.com` and `git clone`
  needs `github.com` in the command's allowed domains.
- Seeing the screen and running the browser tests: P-050. Firefox runs in the sandbox; WebKit does not.
- `pnpm lint:dead` fails in place on the empty `.mcp.json` placeholder: run knip on a copy of the committed files, or let
  CI run it.
- A build may need `fonts.googleapis.com` and `fonts.gstatic.com` in the command's allowed domains.

## Resume line
Read `docs/handoff.md`; the landing (spec 002) is built: go through P-049 with me, then the pull request.
