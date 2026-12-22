# Hosting: configured protections

Last checked: 2026-12-21 · Plan: Hobby

How the hosting is protected **today**. Trail item F2.9 (still open: the "Scanning" rule in "Firewall"). Base: B17
(firewall), B07 (platform), A24 (plans). No secret, token, anyone's IP or internal URL.

## Account
- [x] 2FA with an authenticator app, a passkey and the recovery codes saved (owner, 2026-12-21)
- [x] Deploy through the Git integration (no token)

## Deployment protection
- **Scope:** Standard Protection: previews and generated URLs ask for login; the production domain stays open.
- **Checked with:** `curl` on the latest preview URL → 302 to the Vercel login (2026-12-21)
- **Bypass for automation:** not used

## Variables
None today: the site reads no environment variable (F2.5). The first one goes in as a **Secret**, with a
different value in production and in preview.

## Build
Vercel runs `pnpm run build` with pnpm 11 and Node 26, both from `package.json` (build log of 2026-12-21; the project
setting still says Node 22 and does not apply). It uses its own Next.js adapter, so the built pages are not in the folder
a local build uses. The build itself: `site.md`.

## Firewall
No custom rule yet (active configuration read on 2026-12-21). Hobby allows up to 3; in the screen of a new rule
only the AI part asks for Pro (owner, 2026-12-21). First rule planned, in Log for about 10
minutes and then Deny: "Scanning", for paths the site does not have (environment files, the Git folder,
WordPress pages, and PHP, SQL or backup files; the list is in B17). No rate limit: the site has no form or
route that takes a POST.

## Bots
- **Bot Protection:** Log since 2026-12-21 (set by the owner). Decide on Challenge after looking at what it logs.
- **AI Bots:** Log since 2026-12-21, for both groups (crawlers that train models and assistants that answer people).
  Reason: okin.club is Okin's public front door, so AIs may read it, and the owner sees which ones do.
- **Attack Mode:** off. It is the emergency button during an attack.

## DNS and email
- DNS on Vercel's nameservers, without DNSSEC (ADR 0006).
- `okin.club` sends email only through Google Workspace: SPF, DKIM and DMARC (`p=quarantine`).
  `okinclub.com.br` sends none: SPF `-all` and DMARC `p=reject`. Subdomains inherit the DMARC policy.

## What the hosting does not do
- Warn when the site is down: monitoring (F2.7) comes right after the landing is live, with the status page (P-038).
