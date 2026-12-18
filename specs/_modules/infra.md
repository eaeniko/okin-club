# Module: Infra and deploy

Goes deeper into **Security** and **Decisions** about where and how the code runs. Base: A08 (CI/CD), A10 (hosting, environments, rollback, cost), A11 (logs, errors, uptime), B07 (platforms), B09 (GitHub). A production deploy is always a human action: the agent prepares it, you confirm.

## When to apply
- A new or changed GitHub Actions workflow, Dependabot or lefthook config.
- A new deploy, a platform switch (Vercel, Cloudflare, Cloud Run, Supabase, Firebase) or a new environment (preview, staging).
- A new environment variable or secret.
- Domain, DNS, headers or CORS configured on the platform.
- Logs, Sentry, uptime, alerts; a scheduled cron; a Dockerfile or devcontainer.

## Sections to paste into the spec

### Where it runs
| Part | Platform and project | Public or app-only? | Plan and the limit that matters |
|---|---|---|---|

### Environments and variables
| Variable | Public or secret | dev | preview | production | Who registers it and where |
|---|---|---|---|---|---|

Questions: does the preview use fake data and is it protected by login? Are the production values different from the dev ones?

### Pipeline and deploy
- Which workflow changes? Which permissions does it ask for? Are all actions pinned by SHA?
- How does the code reach production (the platform's Git integration, `workflow_dispatch`, OIDC)? Who presses the button?
- Does the migration run before the code? What is the rollback (command checked in the docs)?

### Cost and operations
- What could run up a big bill (a loop, an attack, AI, SMS)? Which alert or cap exists?
- How do you find out it is down or failing (uptime, Sentry, an alert on the phone)?

### Filled-in example (reminder service on Cloud Run, in "Easy Booking")
> **Where it runs:** `reminders` on Cloud Run, private (`--no-allow-unauthenticated`), with a dedicated service account; Cloud Scheduler calls it every 15 minutes with its own identity.
> **Variables:** the SMS provider token is a secret, only in production, in Secret Manager with a pinned version; in dev, the provider's test account.
> **Pipeline:** `deploy-prod.yml` with `workflow_dispatch`, `permissions: {}` at the top and `id-token: write` only in the job; authentication through OIDC with a condition on the repository's numeric ID.
> **Rollback:** send the traffic back to the previous revision; the command lives in `docs/runbooks/deploy-and-rollback.md` with the link to the official docs and the mark "check before using" (kit rule).
> **Cost:** a US$ 10 budget alert (on GCP the alert warns, it does not cut); at most 3 SMS per appointment.
> **Operations:** Sentry with restricted collection; uptime hitting `/api/health`; an alert if the job fails twice in a row.

## Done when
- [ ] Workflows with minimal `permissions`, actions by SHA, `persist-credentials: false` and `timeout-minutes`; actionlint and zizmor passing (A08).
- [ ] No secret in a workflow, in Wrangler's `vars` or in a repository file; `.env.example` with the new variables.
- [ ] Previews protected and without real data; production only from `main` and by a human action.
- [ ] `docs/runbooks/deploy-and-rollback.md` updated: where it runs, how to deploy, rollback and where the variables live.
- [ ] Budget, error and uptime alerts written down in `docs/system/hosting.md`.
- [ ] Logs with redaction and generic errors for the client (A11).
- [ ] No required check removed or marked as optional.

## Reviewer
`infra-reviewer`. Secrets and the agent's configuration files: also `security-reviewer`.
