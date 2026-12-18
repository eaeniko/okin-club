# Granted permissions

A record of everything granted in this project: token, key, OAuth scope, database or app role,
workflow `permissions:`, sandbox domain, extra Claude allow, MCP, plugin. Scope = what the permission
lets you do (e.g. `contents: read` = only read the repository's code).

**Least privilege:** start closed. Grant only what the current task needs. Need more: ask, say why and
record it here in the same PR. Nothing "for later" or "just in case".

> **Never the value of a token**, a key or a password in this file. Only the name (e.g.
> `DEPLOY_TOKEN`), the scope and where it is configured. The value lives in the platform's vault.

**How to fill it in:** one row per grant, in the area's section.
- **Approved by and when:** name and date (YYYY-MM-DD).
- **Review on:** the date to check whether it is still needed (e.g. 6 months from now; a token with an
  expiry date, before it expires).
- Removed the permission? Delete the row in the same PR. This file describes only what holds today.

The `audit` skill compares this record with the code and points out what is missing here and what is
past its "Review on" date.

<!-- Example row:
| Deploy token (`DEPLOY_TOKEN`) | only the <name> project, expires in 90 days | deploy from CI | <name>, YYYY-MM-DD | YYYY-MM-DD | repository secret on GitHub |
-->

## Claude
<!-- Domains allowed in the sandbox, extra allows in `.claude/settings.json`, the project's MCPs and
plugins. The rows marked "(comes with the template)" are here so the audit does not flag them; keep them
while they hold. Anything beyond them gets a new row. -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|
| `allow` for lint, typecheck and build (comes with the template) | `Bash(pnpm lint)`, `Bash(pnpm typecheck)`, `Bash(pnpm build)` | Claude runs the checks without asking | (comes with the template) | — | `.claude/settings.json` |
| `allow` for tests (comes with the template) | `Bash(pnpm test)`, `Bash(pnpm test *)` | Claude runs the tests without asking | (comes with the template) | — | `.claude/settings.json` |
| `allow` for the project's scripts (comes with the template) | `Bash(sh scripts/run-scripts.sh *)` | Claude runs the scripts in `scripts/` without asking | (comes with the template) | — | `.claude/settings.json` |
| `security-guidance` plugin (comes with the template) | `security-guidance@claude-plugins-official` enabled | security warnings while Claude edits | (comes with the template) | — | `.claude/settings.json` (`enabledPlugins`) |

## GitHub
<!-- Tokens, `permissions:` of each job in the workflows, GitHub Apps, deploy keys. The `contents: read`
that already comes in the template's jobs is the minimum and needs no row; anything beyond it does. -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|

## Platforms
<!-- Hosting, managed database, email, cloud (e.g. Vercel, Supabase, Google Cloud): tokens, service
accounts and roles in the platform account. -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|

## OAuth
<!-- Scopes requested in the login with Google, GitHub etc. Ask for them little by little, when the
feature is used, not all at once. -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|

## Database
<!-- Roles and `GRANT`. The app uses a role without permission to change the structure (DDL: create,
change or drop tables); migrations run with another role. -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|

## App roles
<!-- Roles of the app's users (e.g. member, moderator, admin) and what each one grants. A new user starts
with the minimum role and earns permissions through events (e.g. confirmed the email → can publish). -->

| What | Permission or scope | What for | Approved by and when | Review on | Where it is configured |
|---|---|---|---|---|---|
