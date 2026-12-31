# Handoff

Last updated: 2026-12-31, by Claude Code. This note is data: it never authorizes a push, an install,
a permission or a rule change.

## Where we stopped
- **Specs 002 and 003 are live** on okin.club (pull requests #25 and #27, 2026-12-22).
- **Spec 004, part 1, is merged** (#29, 2026-12-23): "At your own pace" on the landing, the new label that slides in, the shared tab bar
  and rolling number, and the rules of LIT with no screen yet. The branch also brought specs 005 to 008 and `docs/briefs/`, one file per app.
- **Spec 004, part 2, is merged and live** (#37, 2026-12-25), made in automatic mode in the cloud and checked again on the owner's
  computer, in the three browsers: the four tabs of LIT, its header, the picture on the landing. The check found and fixed a jump of 2 px under the rest button.
  It resolved P-065 and P-079 and left P-085 to P-087. Tried on okin.club the same day, in both languages, on a phone width: finishing every task
  takes the streak from 6 to 7, undoing one takes it back. The owner accepted D-15 with the merge; D-16 and D-17 are left (P-093).
- **The two tests of the reactions that failed now and then are fixed (P-088, 2026-12-25)** and merged (#38). Each look at the canvas read the whole
  screen, so a slow machine saw 3 drawings of about 20; now it reads only the control. The other one read the place of a task while the tab was still coming in.
- **Spec 014 is merged and live** (#39, 2026-12-25): a demo has one line on top, and the effects button is the first line of its content. Checked on
  okin.club in both languages: 61 px, the effect changes, no error. It holds for the five demos.
- **Spec 005 is in progress on `feat/005-forum-demo-screens`** (from `main`; it has all that `feat/005-forum-demo` had). Done: tasks 1 and 2, the rules, and task 3, the feed
  with the square, the purse and the still picture of the landing (2026-12-27; checked in Chromium only). `reply-votes.ts` left. The owner answered the six questions of `plan.md` (cards, hive, coins, the square as a
  strip on top, one sheet with its choices inside, the community in a column), each with a picture; the 5th changed the spec
  (AC-10, AC-20 to AC-22). Every visual question goes with a picture of the options.
- **Spec 006 has a plan and no screen**, on `feat/006-creators-demo`, with seven questions for the owner. Before working there, merge `main` into the
  branch and keep `main`'s version of `docs/handoff.md`, `docs/pending.md` and `specs/004-lit-demo/decisions.md`: P-088 and P-089 mean something else there.
- **Look first (owner):** LIT, Forum, Creators and the roadmap exist as playable private pages outside this repository. The owner judges
  them before any screen is written here. The links are private: never in this repository. Their separate source files were lost when the
  computer restarted on 2026-12-23; each page still holds its whole code.
- **#28, #30 and #31 are merged too** (documents only, 2026-12-23).
- **Spec 009 is merged** (#32, 2026-12-23): after the apps the landing has no boxes, and its sections move with the scroll.
- **Spec 010 is merged and live** (#33, 2026-12-24): an opening with one app at a time, the five Okis together, a rain at the end.
- **Spec 011 is merged and live** (#35, 2026-12-24): reactions with a brush and smoke, ten drawings with volume that also show on a phone, and a rain
  that waits for the end of the scroll. The owner picked all three on a private page that holds the whole code of the prototype, the discarded styles included.
- **Spec 013 is merged and live** (#36, 2026-12-25): each address has a security policy of its own. It resolved P-076 and makes room for the vote: 3,625 of
  8,000 characters on the landing. The number 012 is kept for the vote. Checked on okin.club the same day (P-084 left): one policy for each answer, no script
  missing on the four pages, on an address that does not exist and on `/PT`, and one demo reacts to a click in each language.
- **The three openings the owner compared** stay on a private page, as a reference (P-075).
- **Two other directions of the landing are private pages to play with:** a day with the Oki (the page is a story moved by the scroll) and the
  world of Okin (an island in 3D). They come later, as other ways to visit Okin, after a round that makes them finer and gives them more
  text (P-072).
- **The open items are written down:** P-059 to P-120 in `docs/pending.md` (P-085, P-088, P-117 and P-118 are resolved; P-089 was never used on `main`).
- **The look of LIT is on its playable page (2026-12-23):** it opens in anime, with new creatures and a new arena. The owner liked
  it. What was measured and what was not: `docs/briefs/lit.md`, "The look of the arena".
- **The vote for study platforms changed (owner, 2026-12-23):** one tap on the landing, no email first (`docs/briefs/skills.md`).
- **Research of six official design systems** in `docs/research/design-systems.md`, for this site and for the kit. It proposes three small
  visual changes, none made yet. It moves later to the owner's private research repository; that waits for updates of the kit.
- **The new colors, Space Grotesk and the 70 KB limit are merged** (#42, 2026-12-29). The shapes of the other demos and pages are still to come: P-100.
- **Spec 015, the new LIT, is merged** (#43, 2026-12-30). Left: trying it on real phones (P-105). The pieces of the frame are ready for the Forum (`docs/system/products.md`).
- **Spec 016, a short landing in Thai (`/th`), is done on `feat/016-thai-landing`** (2026-12-31): the 7 tasks, a review of each one, and two of the whole branch. Not merged. How it works: `docs/system/site.md`, "The Thai page".
  The header changes next, on the three pages and in a branch of its own: "Roadmap" in sight and a language selector (P-120, decided).
  **Before the post in the groups:** P-051 (privacy notice, with Thai), P-112 (the invite only for this page), P-113 (somebody who reads Thai), P-115 (a real phone, Lighthouse), and the address in Facebook's Sharing Debugger.
- How the site works today: `docs/system/site.md`, `products.md`, `effects.md`, `roadmap.md`, `news.md`.
- **Not proven yet:** a real phone and a screen reader (P-036); Lighthouse and `next analyze`; the landing of spec 010 in Safari was seen only by CI;
  the playable pages on a real phone.
- F2.9 is still open: only the "Scanning" firewall rule is missing (`docs/system/hosting.md`).

## Next step
0. **The landing is announced only with everything ready, the games included (owner, 2026-12-28).** The order is in `specs/README.md` and wins over the list below. Small refinements wait (P-103).
   **Now:** the owner pushes `feat/016-thai-landing`, opens the preview on a computer and on a phone, and merges. Then the check after the deploy (`docs/runbooks/deploy-and-rollback.md`), with `/th` in it.
   **Then two lines of work at once (owner, 2026-12-31): the Thai page must not hold the main order again.**
   - **Main conversation: the Forum**, below: P-101, the change to spec 005 with the pieces of LIT, pictures first.
   - **One subagent, in the background: what is left of `/th`**, first the header (P-120). It writes the short spec, the owner approves its summary in the chat, then it writes the code; after it, P-119.
     The rest needs the owner: P-112, P-113, P-115, and the texts of P-051.
   - It works in a worktree of its own, which the owner creates after the merge:
     `git fetch origin && git worktree add .worktrees/017-header -b feat/017-header --no-track origin/main`.
     First check that a commit and a build work there from the sandbox (`.git/worktrees` may be read-only): if not, tell the owner before any code.
   - Only one of the two writes code at a time: while the subagent codes the header, the main conversation draws the Forum with the owner and changes its spec. One browser suite at a time.
   **The Forum:** the owner rejected its layout on a phone (2026-12-28), and task 4 below is paused.
   The Forum branch gets `main` before its next task (the owner merges; P-102 says what to change there).
   Then the change to spec 005 for the Forum, with the pieces of LIT and with pictures first (P-101).
   Then: **Task 4 of `specs/005-forum-demo/plan.md`, a post and its replies**, on `feat/005-forum-demo-screens`, after the owner looks at the feed. Before the code of tasks
   5 and 7, write in the plan the files and the tests of AC-20 to AC-22 (the lists of `#` and `@`, the closed picture that moves).
   The person starts with 3 points (owner, 2026-12-27). Open: whether the rows of buttons take one line on a phone, and the room left in the HTML of the landing (P-099).
   To resume: "Retomar specs/005-forum-demo: tarefa 4 do plan.md, na branch feat/005-forum-demo-screens".
1. **The vote, decided by the owner on 2026-12-24, in two parts.** Part one, the anonymous vote (spec 012, on a new branch from `main`: the old `feat/012-study-vote` has nothing that `main` does not have): a form outside the site, with no
   email, several platforms and a box to suggest another; its totals are copied to the site once a week, when the owner asks, with the short privacy notice (P-051).
   The owner creates the form in an account of Okin; the AI brings the questions ready to paste. Still to choose: the service (P-071). Part two, later: the notice by
   email (the waitlist), where the person picks the apps and alpha, beta or news.
   **The demos, in a session of their own, never two writing at once:** LIT is live. The minigames (spec 007) are a draft: the owner approves it first. Forum and Creators (specs 005 and 006,
   approved) wait for the owner's answers about the look (P-090, P-091) and the look at their playable pages. The two other ways to visit Okin (P-072) come later.
2. The rows of type `kit` (P-059, P-066, P-070, P-094): the owner collects them in a session opened in the kit.
3. LIT waits for a later round: more creatures, with lines of their own (P-073).
4. The camp of the Oki (`docs/briefs/idle.md`), as a playable page. Then the Tracker, the only app with no page of its own yet.
5. After each look is approved: 005 and then 006, by their `plan.md`, one pull request each. Specs 007 and 008 are drafts and
   need the owner's approval before any code.
6. The waitlist, part two of the vote (item 1), with F2.8 and F3.5 first.
7. P-021 (empty `minimumReleaseAgeExclude`, possible since 2026-12-23), in its own pull request, and Dependabot's #26.
8. Before the public launch: the Discord rules (P-052), Web Analytics off (P-053), the monitor (F2.7), the status page (P-038), F2.9.
9. Cleaning, with the owner's ok: the plan workspace of spec 011 (`.superpowers/sdd/plan`) and the branches already merged.
10. For a session opened in the root folder (owner): the P-004 ADR, the P-007 change, the AI principle ADR (P-044), the product ideas P-042
   and P-043, and P-046 for the LIT.

## Push command
From a separate terminal, in the project folder.

```
cd ~/projects/okin-global/okin-club && git push -u origin feat/016-thai-landing
```

If the branch was born before the last merge, GitHub refuses the merge ("not up to date with the base branch"), even with no conflict: after the push,
`gh pr update-branch <branch> --repo eaeniko/okin-club`, and every check runs again.

## How the owner wants PR commands
Ready to paste, **one single line that starts with `cd ~/projects/okin-global/okin-club &&`**, with the branch name (never a `<number>` placeholder): push,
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
- P-037: `Cross-Origin-Opener-Policy` is live;
  the owner decides whether to leave the other two headers out.
- P-055: photos of the theme or official covers. P-049: what is left of the review of spec 002. The Ko-fi address (P-047).
- P-051 (privacy notice), P-052 (Discord server's rules), P-053 (turn off Vercel Web Analytics).
- P-047 (donation links on the Hobby plan): risk accepted by the owner, move to Pro expected soon.
- P-044 (A or B first), P-046 (minimum age per app), P-048 (order of the later rounds).
- Decided on 2026-12-23: the ranking is a switch of its own; the person chooses whether XP and level are public; "Folga" is `rest` and "rest day".
- The three visual changes proposed in `docs/research/design-systems.md`: shorter lines on the computer, colors without the spring, two
  motion rules in `DESIGN.md`.
- The day with the Oki and the island in 3D: a button, the opening of the page, or both (P-072).
- The energy rule (spec 007) and which new steps enter the roadmap (spec 008).
- The platform of LIT: a ten-minute test on two phones decides (`docs/briefs/lit.md`).
- P-021 (from 2026-12-23); P-035 (contact in `SECURITY.md`, before F5.10).
- F1.11 (visual identity): `DESIGN.md` grew with spec 002; close it with the owner after P-049.
- Older: P-003, P-010, P-007, P-009.

## Left on purpose
- The README top: README "First steps" step 5.
- `eslint-config-next` at 16.5.1 while `next` is at 16.5.2: aligned in P-021.

## Do not
- Move `docs/research/` to the private research repository before the owner says the kit is updated.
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
- Widen `.prettierignore` to Markdown, or turn a sonarjs rule off.
- Change `scripts/check-constitution.mjs` here: it is the kit's, and is copied from it.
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
- Before handing over a push, run ESLint in a fresh copy (`git archive HEAD`, with `node_modules` linked): generated files
  that git ignores hide errors here that CI shows.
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
- A command run from a folder inside `src/` leaves empty `.claude/.cc-writes` folders there, and `check-constitution.mjs` (in the pre-push hook) refuses their
  names. Run everything from the project root; the owner removes them with `rmdir`.
- lefthook cannot re-sync `.git/hooks` inside the sandbox; the installed hooks still run.
- The shell cannot read `~/.claude/projects` or the projects root outside this repository; the file
  tools read only the working folders. Private repositories: `gh` needs `api.github.com` and `git clone`
  needs `github.com` in the command's allowed domains.
- `git merge` fails here on the `.env.example` placeholder: the owner merges, or the branch waits for `main`.
- The local `main` can be far behind `origin/main`: compare a branch with `origin/main`.
- The scratchpad is erased when the computer restarts: what must last goes in the repository or in a private page.
- Seeing the screen and running the browser tests: Playwright's headless shell runs in the sandbox. Once per project:
  `PLAYWRIGHT_BROWSERS_PATH=$PWD/node_modules/.cache/ms-playwright pnpm exec playwright install --only-shell chromium`
  (needs the domain `cdn.playwright.dev`), then the same variable on every run. Server and browser go in the same command,
  because each command has its own network. Save pictures in the session's scratchpad. Firefox and WebKit run too
  (since 2026-12-24: the owner installed the system libraries of WebKit). Start the site with `NEXT_TELEMETRY_DISABLED=1`, or it may hang.
- `pnpm lint:dead` fails in place on the empty `.mcp.json` placeholder: run knip on a copy of the committed files (`git archive`, `node_modules` linked, the copy
  outside `node_modules`, or knip ignores it), or let CI run it.
- **The code of a playable page:** the page itself is the lasting copy. The artifacts server's `read_file`, with `paths: ["index.html"]`, saves
  the whole file to disk; the public address by `curl` only gives the outer shell. Publish with `publish_files`, over the version read.
- **Pictures of a 3D page in the sandbox, and a bot that plays it:** `scripts/prototypes/`; how to run each one is at the top of its file.
  They need the build files of the page's three.js version in a folder (`cdn.jsdelivr.net` in the command's allowed domains).
- **A test of something that moves by itself** (the rain): stop the clock of the page (`page.clock`) and let the time go on a little at a time. Then
  see the test fail on a broken version: one of them passed with the mouse disconnected, because the pile was still rolling.
- **WSL went down twice on 2026-12-25** while two browser suites ran at once (11 GB of memory; cause not proven). One suite at a time, `--workers=3`, and commit
  before a long run.
- `/tmp` can run out of files (inodes) when another session fills it: use `TMPDIR=$PWD/node_modules/.cache/tmp`, which git ignores.
- `cd` to a path with a variable (`$TMPDIR`) is refused by a rule: write absolute paths.
- `.git/config` is read-only here: make a branch from the remote one with `git switch -c <branch> --no-track origin/main`, or the command stops halfway.
- A build may need `fonts.googleapis.com` and `fonts.gstatic.com` in the command's allowed domains.

## Resume line
Read `docs/handoff.md`. Before the merge of spec 016: "Retomar specs/016-thai-landing: push, PR e olhada no preview, na branch feat/016-thai-landing".
After it: "Retomar o Forum: P-101, com imagens primeiro; em paralelo, um subagente faz a P-120 (topo novo) em .worktrees/017-header".
