# System threat model

Last review: 2026-12-22 (spec 002) · Next: the waitlist spec, or the public launch (F5.15)

The spec of each feature already asks "how would someone use this for harm" (threats in 15 minutes, in
`specs/_modules/security.md`). This file looks at the **whole system**: what adds up across features
and nobody sees in one spec alone. Base: B01, B17.

No secret, internal URL or real personal data. Describe the risk and the defense, never the attack
recipe.

## What to protect
- What the page says and runs: a visitor trusts that a page on okin.club comes from Okin.
- The domain and the hosting account: whoever controls them controls the page and the email.
- The visitor's privacy: today only the IP and the user agent, in the hosting's log.
- Availability: a static page, with little at stake while there is no login.

## Who attacks
| Who | What they want | Example |
|---|---|---|
| Anonymous person on the internet | data, spam, taking it down | tries the open routes |
| Malicious logged-in user | to see or change someone else's data | swaps the ID in the URL |
| Another customer (another account, another tenant) | the competition's data | reads a resource of another account |
| Bot or AI agent | scraping content, mass sign-ups, burning your quota | thousands of calls per hour |
| Compromised dependency | running code in the build or on the server | package with a malicious version |
| The coding agent, tricked | running an order hidden in a file, issue or page | prompt injection |
| You, by mistake | deleting production, leaking a key | a command in the wrong environment |

## Data flow
See the diagram in `docs/architecture.md`, section "Data": where each piece of personal data comes in,
where it lives and which provider it goes to. Every arrow that crosses a boundary (browser → server,
server → provider) is a place to check.

## Threats
Likelihood and damage: high, medium or low. **High threat** = high damage with medium or high
likelihood. State: **closed** (the defense and the test exist), **accepted** or **open** (it becomes a
P-NNN in `docs/pending.md`).
- **The one who accepts a risk is the project owner**, in the current message, with the reason, who
  decided, the date and the review date. Claude proposes; it never marks "accepted" on its own.
- **Public repository:** an **open** high threat is not described here. The row says "reserved
  (security)", with the P-NNN; the detail goes to a private place (see `docs/pending.md`) and comes here
  after it is closed.

| Threat | Where | Defense (file) | Test | Likelihood × damage | State |
|---|---|---|---|---|---|
| A script added to the page after the build | every page | only the scripts present in the build run, by hash: `src/lib/security-headers.ts`, `scripts/build-site.mjs` | `security-headers.spec.ts` "refuses an added one"; still to check on a Vercel preview (P-033) | low × high | open (P-033) |
| Text typed in a demo running as code | LIT and Tracker demos | React shows it as text; 60 characters; it never leaves the browser | `lit-demo.test.tsx`, `tracker-demo.test.tsx` | low × medium | closed |
| Another site showing okin.club inside a frame | every page | `frame-ancestors 'none'` | `security-headers.spec.ts` | low × medium | closed |
| A malicious package in the build | CI, Vercel build | 7-day wait (one exact version exempt until P-021 is done), no install scripts by default, lockfile, exact versions (`pnpm-workspace.yaml`) | CI installs with a frozen lockfile; the wait itself has no test | low × high | open (P-021) |
| A false or wrong claim published in the content files | roadmap, news | reviewed pull request, checked format | the schema tests check only the format | low × medium | closed |
| Someone taking over the domain or the hosting account | Vercel, the DNS | 2FA with an app and a passkey, recovery codes saved (`hosting.md`) | checked by the owner on 2026-12-21 | low × high | open (F2.9) |
| The Discord invite expiring and being taken by another server | "Follow along" and footer links | an invite that never expires, never deleted | the owner checks it in Discord (P-049) | low × medium | open (P-049) |
| The X account of Okin belonging to somebody else, or being taken later: the page asks people to follow it and to post its name | "Follow along" and the links of the ideas | the address is in one place (`links.ts`); the owner keeps the account with 2FA | the owner confirmed on 2026-12-23 that the account is the owner's (P-074) | low × medium | open (P-074) |

## When to redo it
- A large feature (a "large" spec).
- A new provider (database, email, payment, AI, hosting).
- After any incident.
- Before the public launch (trail item F5.15).
- At least once every 6 months.
