# Runbook: deploy and rollback

> Principles: **build and tests in CI; production only from `main` and by a human action; a database
> migration before the code that depends on it; rollback rehearsed before you need it.**
> Claude prepares the deploy; you are the one who triggers production.

## How this project goes to production
- **Where it runs:** Vercel, Hobby plan. No database and no variable (`docs/system/hosting.md`).
- **How it goes up:** Vercel's Git integration. A pushed branch makes a preview; **a merge into `main` goes to
  production**, documentation merges included.
- **Build:** Vercel runs `pnpm run build`, with the pnpm and Node versions of `package.json` (read in the build log of
  2026-12-21). It builds twice and stops if the script lists differ (`docs/system/site.md`).
- **Deploy credential:** none of ours: the Git integration.
- **Preview:** behind Vercel's login.

## Before each production deploy
- [ ] Green CI on `main` (ci, security, workflows-lint).
- [ ] Database migration, if any: **additive only** (expand/contract) and applied **before** the code.
      Never a `reset`, a `DROP` or a "force push" of the schema in production.
- [ ] You know which deploy is current (where to go back to if it goes wrong).
- [ ] A change to the site: the preview was opened and passes the check below.

## After each deploy that changes the site (2 minutes)
A fault in the security policy looks like a normal page whose buttons do nothing, so look for it:
- [ ] `/`, `/pt`, `/th`, `/roadmap`, `/pt/roadmap` and an address that does not exist open with their texts.
- [ ] One demo opens and reacts to a click, on `/`, on `/pt` and on `/th`: each page has a policy of its own, so one does not prove the others.
- [ ] The browser's console shows no "Content Security Policy" error on any of those six addresses. On a preview, ignore the ones that name
      `vercel.live` (Vercel's own toolbar).
- [ ] No other merge until this is done: on Hobby, each merge uses up the one deployment you can go back to.

**"Build failed" on Vercel:** production is untouched. Read the end of the log: a message about scripts, pages or the policy
comes from `scripts/build-site.mjs`.

## Rollback
Going back to the previous version.

### Vercel (command verified)
```bash
vercel rollback                  # takes production back to the previous deployment
vercel rollback status           # follows the rollback in progress
vercel promote <id-or-url>       # undoes the rollback (and turns automatic domain assignment back on)
```
- On the Hobby plan you can only go back to the **immediately previous** deployment. If another merge came after the bad
  one, that is the bad one too: open a pull request that reverts the merge (`git revert -m 1 <merge>`).
- It also works from the dashboard: Deployments → previous deployment → Instant Rollback.
- Docs: <https://vercel.com/docs/cli/rollback> and <https://vercel.com/docs/instant-rollback>

### Google Cloud Run (CHECK THE DOCS BEFORE USING)
- The idea: send 100% of the traffic back to the previous revision.
- Official docs with the current commands: <https://cloud.google.com/run/docs/rollouts-rollbacks-traffic-migration>
- Don't copy a command from an old tutorial: check the docs and write down here the command that
  worked, with the date.

### Cloudflare Workers (CHECK THE DOCS BEFORE USING)
- The idea: go back to a previous version of the Worker.
- Official docs: <https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/>
- Write down here the command that worked, with the date.

### Database
- A bad migration is not "undone" by an app rollback: fix it **forward** with a new migration.
- Lost data: `docs/runbooks/restore-backup.md`.

## After a problem in production
1. Rollback first (section "Rollback" above), investigation after.
2. Fix it with a test that reproduces the problem, a normal PR, green CI.
3. After a rollback, a merge does **not** reach okin.club by itself: promote the new deployment (`vercel promote`, or
   Deployments → Promote), then do the 2-minute check.
4. Record it below.

## Record of rehearsals and incidents
| Date | What happened (or "rehearsal") | Command used | Time to recover | What changed |
|---|---|---|---|---|
| <YYYY-MM-DD> | <rollback rehearsal on the preview> | | | |
| 2026-12-20 | Incident: merging PR #11 (foundation setup) at 18:43 UTC gave the first successful production build from this repository, so at 18:44 UTC the generator's placeholder page ("Create Next App", "Hello world!") replaced the old landing on okin.club. `/ads.txt` answers 404 (P-006) and the old Formspree waitlist form is gone (P-005). No data exposed. Every earlier production build from here had failed, which is why the old landing had stayed up | none: offered an Instant Rollback; the owner chose to keep the placeholder live until the "Under construction" page (2026-12-20) | not rolled back | With the Git integration, every merge into `main` whose build succeeds goes to production. Before merging, check what the merge changes on the live site |

> Rehearse the rollback at least once before launching and write the date down here.
