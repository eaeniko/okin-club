# Hosting: configured protections

Last checked: YYYY-MM-DD · Plan: <Hobby | Pro>

How the hosting is protected **today**. Trail item F2.9. Base: B17 (firewall), B07 (platform),
A24 (plans). No secret, token, anyone's IP or internal URL.

## Account
- [ ] 2FA with an authenticator app and a passkey; recovery codes off the PC (`contas-criticas.md`)
- [ ] No token for the whole account; a token only when needed, scoped to one project and short-lived
- [ ] Deploy through the Git integration (no token)

## Deployment protection
- **Scope:** <Standard Protection (previews and generated URLs ask for login; the production domain stays open) | All Deployments>
- **Checked with:** `curl -I <preview URL>` → 401 or a redirect to the login, on YYYY-MM-DD
- **Bypass for automation:** <not used | used in the e2e CI, stored as a GitHub secret>

## Variables
- [ ] Every key as a **Secret** (nobody can read the value after it is saved)
- [ ] A different value in production and in preview

## Firewall (Hobby fits 3 rules; the order matters)
| # | Rule | Condition (summary) | Action | Why |
|---|---|---|---|---|
| 1 | Scanning | path with `.env`, `.git`, `.bak`, `.sql`, `.php`, `/wp-admin`, `/wp-login`, `/xmlrpc` | Deny | The app has none of these; blocking at the edge uses no quota |
| 2 | Limit on the costly flows | POST to `<login, sign-up, forgot-password and AI paths>`, per IP, 60 s window, `<N>` per minute | 429 | Bots burn quota and try passwords there; Hobby fits only 1 rate-limit rule |
| 3 | Spare | empty | — | Free for a webhook bypass or a block during an incident |

- Every new rule stayed in **Log** for ~10 minutes before becoming Deny or Challenge.
- No rule matches the cron path (`/api/cron/...`).
- Blocked IPs (up to 10 on Hobby): <how many and why, without the IP>

## Bots
- **Bot Protection:** <Log since YYYY-MM-DD | Challenge since YYYY-MM-DD>. Webhooks and monitors checked in the dashboard before Challenge.
- **AI Bots:** AI Crawlers (training) = <Deny | Log>; AI Assistants (search and user requests) = <Allow | Log>. Reason: <...>
- **`robots.txt`:** groups and decoy as in B17 (the AI bots' group repeats the rules of the `*` group).
- **BotID:** <not used | Basic on sign-up and AI>
- **Attack Mode:** off. Emergency button: Firewall → ⋯ → Enable Attack Mode (1, 6 or 24 h).

## What the app does because the hosting does not (on Hobby)
- Limit per account and per resource: `<file>`
- Decoy with an alert through the error monitor: `<route and file>`
- Security events kept for 30 days or more (F3.11): `<table or service>`
- External downtime monitor: `<service>`
