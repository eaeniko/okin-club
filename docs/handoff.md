# Handoff

Last updated: 2026-12-21, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- `chore/f2-9-hosting` is merged (PR #23, `78ecbbd`). **F2.9 is still open** in `docs/trail.md`: only the
  "Scanning" firewall rule is missing (`docs/system/hosting.md`).
- **Spec 002, the landing (MVP step 2), is approved** (owner, 2026-12-21; review of the choices in P-049): `specs/002-landing/` (`spec.md`, `texts.md`,
  `research.md`), on branch `feat/002-landing`. The owner asked the AI to build it locally, without pushing.
- **Canvas v4 is done** (private claude.ai canvas, "okin.club landing: protótipos da spec 002"; the owner has the
  link): the eight items of the v3 feedback are in it. Opened in a headless Chromium on
  2026-12-21 (how: P-050): it runs without errors. The owner's look at it is still missing.
- **P-004 decided** (owner, 2026-12-21): shadcn token names plus Okin extensions (row P-004 in
  `docs/pending.md`). The ADR text goes to the root folder: the AI prepares it, the owner saves it.
- The owner's decisions from the brainstorming are in the spec, under "Decisions"; what stays for later rounds is
  in P-048.

### Learned while building canvas v4 (useful for the real code)
- The "empty circle" in the effects was a round hole that did not match the button. Fix: draw the burst whole
  behind, then erase exactly the button's own rounded rectangle, then draw the word and the chip in front.
- The word and the gain chip are laid out together, on one line, and change side near the edge of the screen.
- Pixel mode needs its own font, sprites and block-by-block drawing: scaling the anime drawing down looks bad.
- The showcase and the full-screen demo are on the page at the same time: no fixed `id` inside a demo.
- The LIT guess matches the start of each word, without accents ("estud", "corr", "agua").

### Research done on 2026-12-21 (summaries)
- **Competitors.** Habitica: punishment (losing level, gold and gear), complexity, motivation drops after
  about a month, no progress charts, attributes tagged by hand, Tavern and Guilds closed in 2023.
  Letterboxd, Backloggd, StoryGraph, MyAnimeList and AniList: diaries, statuses, Top 4, mood and pace;
  complaints about no export and "private" entries that still show. Your Gamer Profile (App Store page;
  the site refuses automated reading): XP by rarity, seasons and rankings per platform, daily and weekly
  missions, library with backlog and tier lists, profile customization, feed and chat, monthly recap;
  free plus Premium plans; rated 13+; version 1.0 in November 2026. Ideas for Okin: one account level fed
  by every app with a cap per app, a mixed Top 4, a year in review across media, privacy per section,
  export everywhere, comments that hide spoilers.
- **Higgsfield (AI video).** Maybe, on demand; skip the 2026-12-22 "unlimited" deal (7 days, website only,
  one job at a time, needs a large plan). It trains on what you upload by default, is 18+, and is weak
  at lettering. Check the art promise of the LIT design doc before any use.
- **AI in the apps.** Summary in P-044.

## Next step
1. Owner: push `feat/002-landing` (command below). No pull request yet.
2. AI: the plan (`specs/002-landing/plan.md`), then its tasks, in local commits.
3. Owner: review the result with the list of P-049, then the preview, then the merge.
4. F2.9: create the "Scanning" rule with the owner, then close the item with its proof.
5. From 2026-12-23: P-021 (empty `minimumReleaseAgeExclude`), in its own pull request, and the review of
   Dependabot's PR #19.
6. F1.10 before 2027-01-20.
7. For a session opened in the root folder (owner): the P-004 ADR, the P-007 change, the AI principle ADR
   (P-044), the product ideas P-042 and P-043, and P-045 and P-046 for the LIT.

## Push command
From a separate terminal, in the project folder. Documentation only: nothing changes on okin.club.

```
git push -u origin feat/002-landing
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
- P-049: the choices accepted in advance. The Ko-fi address is missing.
- P-047 (donation links on the Hobby plan): risk accepted by the owner, move to Pro expected soon.
- P-044 (A or B first), P-045 (names of the modes), P-046 (minimum age per app), P-048 (order of the later rounds).
- P-021 (from 2026-12-23); P-035 (contact in `SECURITY.md`, before F5.10).
- P-024 is marked "Security? yes" and described in a public file; the owner chooses between "Security?
  no" and "reserved (security)". Left as it is until then.
- F1.11 (visual identity) stays open until `DESIGN.md` grows with spec 002.
- Older: P-003, P-010, P-007, P-009.

## Left on purpose
- The jsdom setup for component tests has no test using it since the placeholder page left; the landing's
  first interactive component does.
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
- The canvas checks of this session were scripts in the session's scratchpad (gone after a reboot):
  a syntax check of each `.dc.html` (`node --check` of the script, balanced tags, dotted holes only)
  and a run of `renderVals` and of every handler in a Node `vm` with a stub DOM. Rewrite them if needed.

## Resume line
Read `docs/handoff.md`; continue spec 002 (the landing) from the first open task of `specs/002-landing/plan.md`.
