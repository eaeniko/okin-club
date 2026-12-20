# Handoff

Last updated: 2026-12-20, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- Branch `chore/f1-foundation` (from `main` after PR #10), three local commits, **not pushed**:
  the stack install (F1.3), the trail and docs updates (F1.1 to F1.3), and this handoff.
- Trail: F1.1, F1.2 and F1.3 are `[x]`, each with its proof in `docs/trail.md`. Next fixed item: F1.4.
- F1.3 delivered: Next.js stack from `create-next-app` 16.5.1 `--empty` (App Router, `src/`, TypeScript,
  Tailwind, ESLint); every version exact and checked in the registry (list and dates in the F1.3
  proof); `pnpm-lock.yaml`; `packageManager` pnpm 11.29.1 (pnpm switches to it by itself in this
  folder); `engines` Node 26. Checked on 2026-12-20: `pnpm lint` ok, `next typegen` + `tsc --noEmit`
  ok, `node scripts/check-constitution.mjs` ok, `pnpm build` ok (both routes static), both audits clean,
  gitleaks clean on the commit.
- Owner's decision this session: `next@16.5.2` skips the 7-day wait through an exact-version exception
  in `pnpm-workspace.yaml`, because 16.5.1 has five high-severity advisories that CI's audit would
  catch. P-021 empties the list from 2026-12-23.
- Other changes worth knowing: `src/app/globals.css` limits Tailwind's class scan to `src/` (otherwise
  it reads `docs/`, `specs/` and `.claude/` and adds unused CSS); the two Next.js agent blocks sit at
  the end of `AGENTS.md`, and `AGENTS.md` now says that upgrade reminders printed by `next dev` and
  `next build` wait for the owner's ok (`experimental.agentUpgrade` stays at its default, `security`,
  because those reminders are how a security release gets noticed).
- Security review (security-reviewer agent) of the F1.3 changes: 0 blocking, 1 important (the
  agent-upgrade block, fixed with the `AGENTS.md` rule above), 4 suggestions applied (provenance and
  the refused version in the proof, an audit with development packages, no kernel string in the F1.2
  proof) or turned into P-022.

## Next step
1. On this same branch: F1.4 ("Structure" section of `AGENTS.md`), F1.5 and F1.6, in that order.
   - F1.5: `typecheck` as `next typegen && tsc --noEmit` (`LayoutProps` and the route types only exist
     after typegen); `lint:dead` with knip; `lint:dup` with jscpd; the A05 convention rules; the A02
     `tsconfig.json` additions (`noUncheckedIndexedAccess` and the rest); `"type": "module"`; `"lint":
     "eslint ."`; check that ESLint 10 really runs the `eslint-config-next` plugins whose peer ranges
     stop at ESLint 9 (`pnpm peers check` warns about `eslint-plugin-import`, `jsx-a11y` and `react`).
   - F1.6: Vitest and one passing test.
   - Every new package: registry check first (exact name, date 7+ days, license), shown to the owner.
2. Only after F1.6 can the branch be pushed: the pre-push hook and CI require the `test`, `typecheck`,
   `lint:dead` and `lint:dup` scripts. F1.7 is the green CI of that first PR (P-022 and P-023 before it).
3. P-021 from 2026-12-23; then the road to the "Under construction" page (F2.1, F2.2, F2.5, F2.6; F2.3
   and F2.4 `[-]` citing ADR 0005; P-005, P-006, P-020 and the CSP go into that page's spec).

## Left as the generator wrote it, on purpose
- `src/app/layout.tsx` metadata ("Create Next App") and the "Hello world!" page: the "Under
  construction" page spec replaces them.
- `AGENTS.md` placeholders (`<PROJECT NAME>`, the "Structure" example) and the README top: F1.4 and
  F1.9 fill them in.
- `eslint-config-next` at 16.5.1 while `next` is at 16.5.2: aligned in P-021.

## How the owner wants PR commands
Ready to paste, with the branch name (never a `<number>` placeholder): push, `gh pr create`, and option
"B": `sleep 20; gh pr checks <branch> --repo eaeniko/okin-club --watch;` then a `--json name,bucket`
filter (every check except `Vercel` pass or skipping, at least one check, `ci` present) piped to
`grep -qx true && gh pr merge <branch> --repo eaeniko/okin-club --merge --delete-branch`. Once the
ruleset and "Allow auto-merge" are on, `gh pr merge <branch> --repo eaeniko/okin-club --merge --auto
--delete-branch` does the same natively. Drop the `Vercel` exception once the "Under construction"
page deploys. For this branch's PR body, the proposal (the owner confirms when
opening it): `Spec: mini`, because it is stack setup under ADR 0005 with no feature logic and the
first spec comes after setup (README "First steps", step 6), and `Back-end: does not touch`.

## Open decisions
- P-021 (remove the Next.js cooldown exception; align `eslint-config-next`), P-022 (CI audit of the
  development packages), P-023 (Next.js telemetry), P-003, P-010, P-004 (design vocabulary, before
  F1.11), P-007, P-009, P-020 (logo on the "Under construction" page).

## Do not
- Push this branch before F1.6: the pre-push hook fails on purpose without the `test` script.
- Add a placeholder script (e.g. `"test": "echo ok"`) to get CI or the hook to pass.
- Widen `minimumReleaseAgeExclude` beyond exact versions, add `eslint-import-resolver-typescript@3.10.1`
  to `trustPolicyExclude`, or turn off `trustPolicy` or `strictDepBuilds` to get an install through.
- Commit or publish `.next/`: it holds the build's preview and Server Action keys (gitleaks flags them
  in the working tree; `.gitignore` keeps them out of git).
- Add an API, an i18n library or a database "for later" (ADR 0005 names the trigger for each).
- Load a third-party script, a font CDN or an embed on any page (ADR 0005, `docs/privacy.md`).
- Push, open a pull request, merge or change repository settings from inside the AI session.
- Offer a "post do dia": the owner writes one weekly post about Okin, from a session at the projects
  root.
- Stage `.env.example` or the untracked dotfiles and `.claude/` folders the sandbox shows as
  placeholders: stage files by name.

## Sandbox notes for the next AI session
- pnpm's default store is not writable in the sandbox. This session installed with the store in
  `$TMPDIR`: run pnpm with `pnpm_config_store_dir`, `pnpm_config_cache_dir`, `pnpm_config_global_dir`
  and `PNPM_HOME` pointing into `$TMPDIR`, or ask the owner to run the install with the `!` prefix. If
  the owner runs `pnpm install` outside the sandbox, pnpm rebuilds `node_modules` for the default
  store; that is expected.
- Set `NEXT_TELEMETRY_DISABLED=1` on `next` commands.
- `rm -rf` is refused by a guard hook: generate into new folder names instead.

## Resume line
Read `docs/handoff.md`, then continue on branch `chore/f1-foundation` with F1.4, F1.5 and F1.6.
