# Runbook: deploy and rollback

> Principles: **build and tests in CI; production only from `main` and by a human action; a database
> migration before the code that depends on it; rollback rehearsed before you need it.**
> Claude prepares the deploy; you are the one who triggers production.

## How this project goes to production
Fill in:
- **Where it runs:** <e.g. Vercel (app) + Supabase (database)>
- **How it goes up:** <e.g. Vercel's Git integration: a PR makes a preview, a merge into `main` goes to production>
- **Deploy credential:**
  - GCP (Cloud Run) and AWS: OIDC, with no long-lived key stored in GitHub.
  - Vercel, Cloudflare, Supabase, Firebase: the platform's native Git integration, or a token with the
    minimum scope and an expiry date, stored in GitHub secrets. Never a personal token pasted into the
    agent's terminal.
- **Preview:** protected by login and without real data; it never uses the production database or keys.
- **Variables:** production values different from preview/dev ones, in the platform's vault.

## Before each production deploy
- [ ] Green CI on `main` (ci, security, workflows-lint).
- [ ] Database migration, if any: **additive only** (expand/contract) and applied **before** the code.
      Never a `reset`, a `DROP` or a "force push" of the schema in production.
- [ ] You know which deploy is current (where to go back to if it goes wrong).

## Rollback
Going back to the previous version.

### Vercel (command verified)
```bash
vercel rollback                  # takes production back to the previous deployment
vercel rollback status           # follows the rollback in progress
vercel promote <id-or-url>       # undoes the rollback (and turns automatic domain assignment back on)
```
- On the Hobby plan you can only go back to the **immediately previous** deployment.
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
2. Fix it with a test that reproduces the problem, a normal PR, green CI, deploy again.
3. Record it below.

## Record of rehearsals and incidents
| Date | What happened (or "rehearsal") | Command used | Time to recover | What changed |
|---|---|---|---|---|
| <YYYY-MM-DD> | <rollback rehearsal on the preview> | | | |
| 2026-12-20 | Incident: merging PR #11 (foundation setup) at 18:43 UTC gave the first successful production build from this repository, so at 18:44 UTC the generator's placeholder page ("Create Next App", "Hello world!") replaced the old landing on okin.club. `/ads.txt` answers 404 (P-006) and the old Formspree waitlist form is gone (P-005). No data exposed. Every earlier production build from here had failed, which is why the old landing had stayed up | none: offered an Instant Rollback; the owner chose to keep the placeholder live until the "Under construction" page (2026-12-20) | not rolled back | With the Git integration, every merge into `main` whose build succeeds goes to production. Before merging, check what the merge changes on the live site |

> Rehearse the rollback at least once before launching and write the date down here.
