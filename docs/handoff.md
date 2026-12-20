# Handoff

Last updated: 2026-12-20, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- This repository lives in `~/projects/okin-global/okin-club` (the root was renamed from
  `~/projects/okin-club` on 2026-12-20; the kit and the root `CLAUDE.md` still use the old name: P-001).
- Branch `chore/f1-foundation` (from `main` after PR #10), local commits, **not pushed**: F1.3 to F1.6,
  their review fixes, the P-022/P-023 change (`3c14c72`) and this handoff.
- Trail: F1.1 to F1.6 are `[x]`, each with its proof in `docs/trail.md`. Next fixed item: **F1.7**
  (green CI on the first PR), still `[ ]`: its proof is the link to the green run.
- P-022 and P-023 settled by the owner (2026-12-20) and removed from `docs/pending.md` in `3c14c72`:
  - P-022: CI's `dependencies` job runs `pnpm audit --audit-level high` without `--prod`, so the
    development packages are audited too.
  - P-023: Next.js telemetry off: `NEXT_TELEMETRY_DISABLED: "1"` on the `ci` job, `containerEnv` in
    `.devcontainer/devcontainer.json` for Codespaces, and `pnpm exec next telemetry disable` once per
    other machine (README "Run").
- Checked on 2026-12-20 after `3c14c72`: `sh scripts/run-scripts.sh lint format:check lint:dead lint:dup
  typecheck test optional:build` → exit 0; `node scripts/check-constitution.mjs` → ok;
  `pnpm audit --audit-level high` and with `--prod` → no known vulnerabilities; gitleaks on the staged
  change → no leaks; both workflows parse as YAML. Infra review: 0 blocking, 0 important,
  3 suggestions (Codespaces telemetry: applied; the audit note below: in the PR body and "Do not";
  this handoff: rewritten).
- Journal: entry "F1.7 First pull request prepared" written in `docs/journal/2026-12.md`.

## Next step
1. Owner, on the machine: `pnpm exec next telemetry disable`, then `pnpm exec next telemetry status`
   must say "Disabled". If pnpm complains about the store, run `pnpm install --frozen-lockfile` first.
2. Push and open the PR (owner, from a separate terminal), wait for green CI, merge with a merge commit
   (commands below).
3. Next session, after the merge: mark F1.7 `[x]` with the link to the green run as `proof:` and add a
   short journal entry; then F1.8 (lefthook + gitleaks active: `lefthook run pre-commit`; both hooks
   already ran on `3c14c72`).
4. P-021 from 2026-12-23; then the road to the "Under construction" page (F2.1, F2.2, F2.5, F2.6; F2.3
   and F2.4 `[-]` citing ADR 0005; P-005, P-006, P-020 and the CSP go into that page's spec).

## PR commands
- `git push -u origin chore/f1-foundation`
- `gh pr create --repo eaeniko/okin-club --base main --head chore/f1-foundation --title "chore: foundation setup: Next.js stack, lint, formatting, type checking and tests (F1.1-F1.6)" --body-file <file>`,
  the body from `.github/pull_request_template.md` with `Spec: mini` and `Back-end: does not touch`,
  foundation work (F1.1 to F1.6 under ADR 0005, no feature logic), "Pending items resolved":
  `P-022: reserved (security)` (a "Security? yes" row in a public repository) and P-023; "Out of this
  PR": P-021, P-024, P-026. The session of 2026-12-20 left a ready body in its scratchpad
  (`pr-body.md`), which a reboot may clear.
- Then option "B" (see "How the owner wants PR commands").

## How the owner wants PR commands
Ready to paste, with the branch name (never a `<number>` placeholder): push, `gh pr create`, and option
"B": `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;` then a `--json name,bucket`
filter (every check except `Vercel` pass or skipping, at least one check, `ci` present) piped to
`grep -qx true && gh pr merge <branch> --repo eaeniko/okin-club --merge --delete-branch`. Once the
ruleset and "Allow auto-merge" are on, `gh pr merge <branch> --repo eaeniko/okin-club --merge --auto
--delete-branch` does the same natively. Drop the `Vercel` exception once the "Under construction"
page deploys.

## Open decisions
- P-021 (from 2026-12-23); P-026 (write the A05 extras and the test exemptions into the constitution,
  maybe with an ADR; before the first spec's code).
- P-024 is marked "Security? yes" and described in a public file. The security reviewer suggested the
  owner choose between "Security? no" (the script only reads the repository's own files; a fork PR can
  already run any code in CI through its own tests) and "reserved (security)". Left as it is until the
  owner decides.
- Kit suggestions to offer the owner once, one line each ("Isso serve para o kit: ... Anoto?"):
  (1) the template's CI and pre-push could run `optional:format:check`, so every project that has a
  formatter checks it; (2) the `specs/README.md` size table could have a "foundation" row for setup work
  that is neither "mini" (text, color) nor a feature.
- Older: P-003, P-010, P-004 (design vocabulary, before F1.11), P-007, P-009, P-020.

## Left as the generator wrote it, on purpose
- `src/app/layout.tsx` metadata ("Create Next App") and the "Hello world!" page: the "Under
  construction" page spec replaces them (and the F1.6 test with them).
- `AGENTS.md` top placeholders (`<PROJECT NAME>`, the stack sentence) and the README top: F1.9 and README
  "First steps" step 5.
- `eslint-config-next` at 16.5.1 while `next` is at 16.5.2: aligned in P-021.

## Do not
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
- `prettier --check .` fails inside the sandbox only if the allowlist in `.prettierignore` is removed:
  the sandbox's placeholder dotfiles at the root cannot be read.
- Typed ESLint rules only see files on disk: to prove a rule fires, write a probe file under `src/`,
  lint it and delete it (`rm` of single files; `rm -rf` is refused by a guard hook).
- A global post-edit hook runs Prettier and ESLint on every file the AI edits.
- lefthook cannot re-sync `.git/hooks` inside the sandbox ("read-only file system"); the installed
  hooks still run.
- The auto mode check refuses reading `~/.claude/projects` and the Claude settings files: copying the
  automatic memory to the new folder name and replacing `okin-club` with `okin-global` in the settings
  are the owner's.

## Resume line
Read `docs/handoff.md`; if PR "chore: foundation setup" is merged with green CI, mark F1.7 with the run link and go on to F1.8.
