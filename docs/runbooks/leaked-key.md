# Runbook: I leaked a key, password or token

> Golden rule: **leaked = compromised.** First **revoke and replace**, then investigate, and only last
> clean the history. Deleting the commit does not solve it: bots scan GitHub in seconds and the secret
> stays in forks, clones, logs and caches.
>
> For Claude: work with the secret's **name**, never ask for or show the value. Ask for confirmation
> before each destructive step.

## Now (first 15 minutes)
1. **Revoke/rotate** in the provider's dashboard: create a new key and **invalidate the old one**.
   If it cannot be revoked, turn off the integration.
   - Where each key lives: the "Secrets inventory" table at the end of this file.
2. **Update the new value** in the vault (Vercel, Cloudflare, GCP Secret Manager, Supabase secrets,
   GitHub Secrets, Codespaces secrets) and **redeploy** what uses the key.
3. Check that nothing is still using the old one: CI, preview, cron, old mobile app.

## Then (same day)
4. **Audit the use** during the period: the provider's logs (calls, IPs), strange charges, created
   resources, accessed data.
5. **Look for other copies:**
   - `gitleaks git --redact .` (history) and `gitleaks dir --redact .` (files);
   - shell history, other `.env` files, CI logs, issues and PRs, screenshots;
   - Claude Code transcripts (`~/.claude/projects/<project>/`).
6. Did the key give access to users' data, and was it misused? Also follow
   `docs/runbooks/data-incident.md`.

## Last (optional, only after rotating)
7. Clean the history with `git filter-repo --sensitive-data-removal` (version 2.47 or newer),
   following GitHub's docs: <https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>.
   It needs a force push (you do it, by hand, aware of the risk) and every clone to be made again. Forks
   keep the data.
8. **Prevent:** what would have caught this? (Was gitleaks installed in pre-commit? Did `.gitignore`
   cover the file? A Claude deny rule?) Add the guard and record it below.

## Record
| Date | Secret (name, never the value) | How it leaked | Revoked on | What changed so it does not repeat |
|---|---|---|---|---|
| | | | | |

## Secrets inventory (names only; never values)
| Name | What it is for | Where it is stored | Where it is used | How to rotate (dashboard link) | Last rotation |
|---|---|---|---|---|---|
| <DATABASE_URL> | <production database> | <Vercel → Settings → Environment Variables> | <app> | <link> | <YYYY-MM-DD> |
