# Handoff

Last updated: 2026-12-21, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- **Spec 001, the "Under construction" page, is finished on the branch `feat/001-under-construction`**,
  committed locally, **not pushed**: English at `/`, Portuguese at `/pt`, icons, link preview, sitemap,
  security headers, its own 404, and 64 end-to-end tests that also run in CI. How it works today:
  `docs/system/site.md`.
- Reviewed by the security, front-ux, quality and infra reviewers. What changed because of them: spec,
  "Changes after approval". What stayed open: P-033 to P-036.
- P-005, P-020 and P-026 left `docs/pending.md` with the owner's ok (2026-12-21).
- **The merge puts the page on okin.club**, in place of the generator's placeholder.

## Next step
1. Owner: push the branch, open the pull request and look at the **preview**: `/` and `/pt` open with no
   redirect loop, `/en` leads to `/`, `/pt-br` leads to `/pt`, and Lighthouse on mobile is 95 or more
   (AC-16; from the browser's own tools, logged in to Vercel). Errors that name `vercel.live` come from
   Vercel's preview toolbar, not from the page. Write the number in the pull request, then merge.
2. Right after the merge, on okin.club: the same addresses, a shared link in a private Discord channel (the
   picture only exists in production) and the page on a phone (P-036). Merge nothing else before that:
   Hobby only rolls back to the deployment just before (`docs/runbooks/deploy-and-rollback.md`).
3. From 2026-12-23: P-021 (empty `minimumReleaseAgeExclude`), then **F2.6** with the links of this pull
   request's preview and production deployment.
4. Then F2.7 (monitoring), F2.8 (email domain, needed from MVP step 3: the owner decides whether to skip it
   until then, with the reason recorded) and F2.9 (hosting configuration, with P-027 and P-028 before it).
   F1.10 before 2027-01-20.
5. The landing (MVP step 2) starts from its own spec, with P-033, P-034 and P-036.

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
- P-021 (from 2026-12-23); P-027 and P-028 (before F2.9); P-035 (contact in `SECURITY.md`, before F5.10).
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
Read `docs/handoff.md`; check that PRs #14 (F2.1 to F2.5) and "docs: record four kit suggestions" are merged, then start spec 001 (the "Under construction" page) with brainstorming, asking the owner for the logo SVG, the links and the P-004 ok.
