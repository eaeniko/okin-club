# System threat model

Last review: YYYY-MM-DD · Next: <date or trigger>

The spec of each feature already asks "how would someone use this for harm" (threats in 15 minutes, in
`specs/_modules/security.md`). This file looks at the **whole system**: what adds up across features
and nobody sees in one spec alone. Base: B01, B17.

No secret, internal URL or real personal data. Describe the risk and the defense, never the attack
recipe.

## What to protect
<!-- From most to least serious. E.g. users' personal data, accounts (login), money and credits, keys
of paid services, reputation (spam sent from your domain), availability. -->
- <...>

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
| <e.g. reading another account's data by swapping the ID> | `/api/projects/[id]` | `src/features/projects/server/dal.ts` checks the owner | `dal.test.ts` "returns 404 for another user" | medium × high | closed |

## When to redo it
- A large feature (a "large" spec).
- A new provider (database, email, payment, AI, hosting).
- After any incident.
- Before the public launch (trail item F5.15).
- At least once every 6 months.
