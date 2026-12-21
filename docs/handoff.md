# Handoff

Last updated: 2026-12-20, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- This repository lives in `~/projects/okin-global/okin-club` (the root was renamed from
  `~/projects/okin-club` on 2026-12-20; the kit and the root `CLAUDE.md` still use the old name: P-001).
- PR #12 (F1.7 to F1.9) and PR #13 (`ads.txt`) merged on 2026-12-20; `https://okin.club/ads.txt` answers
  200 with the AdSense line. okin.club still shows the generator's placeholder page (P-005): the owner
  chose to keep it live until the "Under construction" page replaces it.
- Branch `chore/f2-infra-basics`, committed locally, **not pushed**:
  - **F1.10 `[~]` skipped** (owner, 2026-12-20): the critical-accounts inventory lives as a secure note
    in the owner's password manager, not in a plain-text `contas-criticas.md`, and the owner fills it in
    bit by bit. Come back **before 2027-01-20** (Vercel then requires 2FA with an authenticator app).
    The proof is the owner's "reviewed on <date>"; never ask to see the note.
  - **F2.1, F2.2 `[x]`:** the environments table in `docs/architecture.md`, "Operations" (local,
    preview as the staging, production).
  - **F2.3, F2.4 `[-]`:** no database in MVP steps 1 and 2 (ADR 0005); both go back to `[ ]` if the
    waitlist spec adds one.
  - **F2.5 `[x]`:** gitleaks over every commit of every branch, clean; no code reads an environment
    variable and no workflow reads a secret.
  - P-027 (`www.okin.club` answers 307 from a rule outside the project's domain list) and P-028 (the DNS
    is on Vercel's nameservers, no DNSSEC: decide in an ADR); three learning rows; the journal entry.
- Every merge into `main` deploys to production (Vercel Git integration); a docs-only merge rebuilds the
  same placeholder page.

## Next step
1. Owner: push and merge `chore/f2-infra-basics` (command below).
2. **Spec 001, the "Under construction" page** (MVP step 1; a free item done early: F4.2/F5.6). It
   covers: the one-sentence description in English and pt-BR, the links, the logo (P-020), `/pt-br/`
   routing (ADR 0005), dark mode and a minimal `DESIGN.md` (F1.11, after P-004), metadata in place of
   "Create Next App", the Content Security Policy with hashes (ADR 0005) and P-005. Keep
   `public/ads.txt`. It replaces the placeholder page and the F1.6 test. Reviewers: front-ux and
   security. Before its merge: Lighthouse on mobile ≥ 95 and `next analyze`. Owner inputs: the Okin
   logo SVG copied from the archived old landing (P-020, never the old repository itself); the exact
   Discord, GitHub and X links; an ok or a change to the design vocabulary (P-004) and the dark-mode
   colors.
3. From 2026-12-23: P-021 (empty `minimumReleaseAgeExclude`), then **F2.6** with links that already
   exist: the preview of PR #11 and the production deployment of `d98d5ad` (2026-12-20).
4. After the page: F2.7 (monitoring), F2.8 (email domain, needed from MVP step 3: the owner decides
   whether to skip it until then, with the reason recorded) and F2.9 (hosting configuration, with
   P-027 and P-028 before it). F1.10 before 2027-01-20.

## PR commands
One line, from a separate terminal (not the `!` prefix: it inherits the read-only `gh` token). It
pushes, opens the PR, waits for the checks and merges only if every check except `Vercel` passed or
was skipped and `ci` is among them. The body file is in the session's scratchpad, which a reboot may
clear: `Spec: mini`, `Back-end: does not touch`, the P-027 and P-028 rows, and "On okin.club after
this merge: nothing changes".

```
git push -u origin chore/f2-infra-basics && gh pr create --repo eaeniko/okin-club --base main --head chore/f2-infra-basics --title "docs: map the environments and check secrets (F2.1-F2.5), skip F1.10 for now" --body-file <body file> && sleep 20; gh pr checks chore/f2-infra-basics --repo eaeniko/okin-club --watch; gh pr checks chore/f2-infra-basics --repo eaeniko/okin-club --json name,bucket --jq '[.[] | select(.name != "Vercel")] as $c | ($c | length > 0) and ($c | all(.bucket == "pass" or .bucket == "skipping")) and ($c | any(.name == "ci"))' | grep -qx true && gh pr merge chore/f2-infra-basics --repo eaeniko/okin-club --merge --delete-branch
```

## How the owner wants PR commands
Ready to paste, **one single line**, with the branch name (never a `<number>` placeholder): push,
`gh pr create`, `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;`, then the
`--json name,bucket` filter above piped to `grep -qx true && gh pr merge <branch> --repo
eaeniko/okin-club --merge --delete-branch`. Once the ruleset and "Allow auto-merge" are on,
`gh pr merge <branch> --repo eaeniko/okin-club --merge --auto --delete-branch` does the same natively.
Drop the `Vercel` exception from the filter once the "Under construction" page deploys.

## Open decisions
- P-021 (from 2026-12-23); P-026 (write the A05 extras and the test exemptions into the constitution,
  maybe with an ADR; before the first spec's code); P-027 and P-028 (before F2.9).
- P-024 is marked "Security? yes" and described in a public file. The security reviewer suggested the
  owner choose between "Security? no" (the script only reads the repository's own files; a fork PR can
  already run any code in CI through its own tests) and "reserved (security)". Left as it is until the
  owner decides.
- Kit suggestions to offer the owner once, one line each ("Isso serve para o kit: ... Anoto?"):
  (1) the template's CI and pre-push could run `optional:format:check`; (2) the `specs/README.md` size
  table could have a "foundation" row; (3) the kit's first-deploy guidance could warn that, with a
  hosting Git integration, the first PR with a buildable app goes to production on merge (as happened
  here on 2026-12-20); (4) F1.10 and F5.11 could default to the critical-accounts inventory as a secure
  note in the password manager instead of a plain-text `contas-criticas.md`. All four offered on
  2026-12-20 in the F2.1–F2.5 session; record only what the owner accepts.
- Older: P-003, P-010, P-004 (design vocabulary, before F1.11), P-007, P-009, P-020.

## Left as the generator wrote it, on purpose
- `src/app/layout.tsx` metadata ("Create Next App") and the "Hello world!" page: live in production
  since 2026-12-20; the "Under construction" page spec replaces them (and the F1.6 test with them).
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
Read `docs/handoff.md`; check that the `chore/f2-infra-basics` PR (F2.1 to F2.5) is merged, then start spec 001 (the "Under construction" page) with brainstorming, asking the owner for the logo SVG, the links and the P-004 ok.
