# Handoff

Last updated: 2026-12-20, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- **The projects root was renamed** right after this session: `~/projects/okin-club` →
  `~/projects/okin-global`. This repository now lives in `~/projects/okin-global/okin-club`. Open the
  next session there.
- Branch `chore/f1-foundation` (from `main` after PR #10), local commits, **not pushed**: the F1.3
  stack install, the F1.1–F1.3 trail update, the previous handoff, then this session's F1.4 (`76114f3`),
  F1.5 (`7bbdc42`), F1.6 (`8607113`), the review fixes (`3470887`) and this handoff.
- Trail: F1.1 to F1.6 are `[x]`, each with its proof in `docs/trail.md`. Next fixed item: **F1.7**
  (green CI on the first PR).
- F1.4: where each new file goes, in `AGENTS.md` "Structure"; the folder tree in `docs/architecture.md`
  "Structure" (folders that do not exist yet marked "later").
- F1.5: `"type": "module"`; scripts `lint` (`eslint . --max-warnings 0`), `typecheck`
  (`next typegen && tsc --noEmit`), `lint:dead` (knip), `lint:dup` (jscpd), `format` / `format:check`
  (Prettier, allowlist in `.prettierignore`: app code and root config only, no Markdown, no kit files);
  `tsconfig.json` with `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`;
  `eslint.config.mjs` with typescript-eslint `strictTypeChecked`, the full jsx-a11y set, sonarjs, the
  constitution limits, naming and ASCII-only names, magic numbers in `.ts`, `import/no-cycle`, and the
  layer and per-feature boundaries (`import/no-restricted-paths`, zones read from `src/features/`).
  `format:check` now also runs in CI's Lint step and in the pre-push hook.
- F1.6: Vitest 5 with two projects (`node` for `.test.ts`, `dom` for `.test.tsx` in jsdom),
  `tests/setup-dom.ts`, and `src/app/page.test.tsx` (1 passing test, proven to fail when the page
  text changes).
- New devDependencies (exact versions, registry-checked, 7+ days old, owner's ok): typescript-eslint
  8.75.0, eslint-plugin-jsx-a11y 6.10.2, prettier 3.10.2, eslint-config-prettier 10.2.0,
  eslint-plugin-sonarjs 4.2.3, knip 6.56.0, jscpd 5.4.3, vitest 5.1.2, jsdom 31.3.0,
  @testing-library/react 16.3.3, @testing-library/dom 10.4.2. Not added: `@vitejs/plugin-react` and
  `vite-tsconfig-paths` (Vite 8 handles JSX and `resolve.tsconfigPaths` itself).
- Checked on 2026-12-20 after the last code commit: `sh scripts/run-scripts.sh lint format:check
  lint:dead lint:dup typecheck test optional:build` → exit 0; `node scripts/check-constitution.mjs` →
  ok; `pnpm audit --audit-level high` (development packages included) → no known vulnerabilities;
  gitleaks over the three F1.4–F1.6 commits → no leaks; jscpd and its Linux binary have the same
  maintainer and SLSA provenance.
- Reviews of F1.4–F1.6: security 0 blocking / 0 important / 2 suggestions; quality 0 blocking /
  2 important / 8 suggestions. Applied: the sonarjs exception narrowed to four rules on the kit's
  `scripts/check-constitution.mjs`; `format:check` in CI and pre-push; the boundaries independent of the
  folder ESLint runs from; `.worktrees/**` ignored; the weaker `ban-ts-comment` override removed;
  the doc mismatches. Recorded: P-024 (extended), P-026.

## Next step
1. Owner decides P-022 and P-023 before F1.7 (both are small workflow changes in this same PR):
   - P-022: recommended **yes**, CI audits the development packages too (`pnpm audit --audit-level high`
     without `--prod`). This PR adds 11 of them, including a native jscpd binary that runs in CI.
   - P-023: recommended **turn telemetry off**: `NEXT_TELEMETRY_DISABLED=1` in CI's env, and the owner
     runs `pnpm exec next telemetry disable` on the machine (it writes the user's own Next.js config).
2. Push and open the PR (owner, from a separate terminal; the commands below), wait for green CI,
   merge with a merge commit. F1.7's proof is the link to the green run.
3. P-021 from 2026-12-23; then the road to the "Under construction" page (F2.1, F2.2, F2.5, F2.6; F2.3
   and F2.4 `[-]` citing ADR 0005; P-005, P-006, P-020 and the CSP go into that page's spec).

## PR commands (ready once P-022 and P-023 are settled)
- `git push -u origin chore/f1-foundation`
- `gh pr create --repo eaeniko/okin-club --base main --head chore/f1-foundation --title "chore: foundation setup: Next.js stack, lint, formatting, type checking and tests (F1.1-F1.6)"`
  with a body from `.github/pull_request_template.md` that has `Spec: mini` and
  `Back-end: does not touch`, says it is foundation work (trail items F1.1 to F1.6 under ADR 0005, no
  feature logic), and lists P-024 and P-026 under "Out of this PR".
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
- P-022 and P-023 (above, before F1.7); P-021 (from 2026-12-23); P-026 (write the A05 extras and the
  test exemptions into the constitution, maybe with an ADR; before the first spec's code).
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

## Resume line
Read `docs/handoff.md`, then settle P-022 and P-023 and prepare the first PR of `chore/f1-foundation` (F1.7).
