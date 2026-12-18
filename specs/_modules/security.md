# Module: Security

Goes deeper into the required section **Security**. Base: B01 (threats in 15 minutes), B02 to B08, B15 (typical mistakes of AI-written code), B16 (tests).

## When to apply
- Login, sign-up, session, password, reset, magic link, invite, MFA.
- Roles, permissions, admin area, "who can see or edit".
- A new API key, token, secret or environment variable.
- Input from outside: form, URL parameter, upload, webhook, import by URL, HTML or Markdown typed by the user.
- A new dependency, a new action in CI, a change in `.claude/`, `.mcp.json`, `.github/workflows/`, `.devcontainer/`, `AGENTS.md`, `CLAUDE.md`.
- Payment or anything that spends money per use (email, SMS, AI).
- Writes, changes or deletes data.
- In doubt, treat it as a trigger.

## Sections to paste into the spec

### Surface (what is exposed)
- Which routes, Server Actions, webhooks, uploads and external calls does the change create or change?
- Who calls each one: anonymous, logged-in user, admin, another system?
- Does any sensitive value (price, role, plan, owner) come from the client? Where does the server recompute it?

### Threats in 15 minutes
One line per letter: "can it happen? how do we prevent it?". If it does not apply, say so.
- **Spoofing**: someone pretends to be another person or another system (a fake webhook)?
- **Tampering**: someone changes what they shouldn't (price, role, someone else's file)?
- **Repudiation**: if it goes wrong, do we know who did what?
- **Information disclosure**: which data may show up for whoever shouldn't see it (API response, log, error, bundle)?
- **Denial of service and cost**: someone takes the app down or runs up a big bill (AI, email, SMS)?
- **Elevation of privilege**: a regular user becomes admin or acts as someone else?

### Secrets
- Which keys does the change use? Is each one public by design or a secret?
- Where does the secret live (the platform's vault) and who registers it? (You, through the CLI or the dashboard; never pasted into the chat.)
- Could a secret end up in the browser or the app (`NEXT_PUBLIC_`, `VITE_`, `EXPO_PUBLIC_`)? Which server route holds the key?

### New dependencies
- Which package, why, and can it be solved with what the project already has? (Check in the registry: exact name, age, maintainer, repository.)

### Required negative tests
- List the tests that prove the abuse does not get through. Each one becomes an acceptance criterion.

### New permissions
- Does the change grant something new (token, key, OAuth scope, database or app role, workflow `permissions:`, sandbox domain, MCP, plugin)? What and why? → record it in `docs/system/permissions.md`, without the token's value.
- Is it only what the current task needs? Nothing "for later" or "just in case": start closed and ask for more when you need it.

### Filled-in example (staff invite in "Easy Booking")
> **Surface:** `POST /api/invites` (salon owner), page `/invite/[token]` (anonymous), Server Action `acceptInvite` (logged in).
> **Threats:** Elevation: the invitee tries to pick their own role → the role comes from the invite stored in the database, never from the body. Spoofing: a guessed token → `crypto.randomBytes(32)`, stored as a hash, expires in 48 h, single use. Cost: mass sending → up to 20 invites per day per salon. Disclosure: the invite page does not show the inviter's email.
> **Secrets:** the email service key is a secret; it stays on the server only, registered by you in the Vercel vault as a Secret.
> **New dependencies:** none.
> **Negative tests:** expired token → refused; token used twice → refused; a user of another salon calls `acceptInvite` → 403; body with `role` → 400.

## Done when
- [ ] Every new route and action follows: authenticate → validate (zod) → authorize the resource → execute → return only what is needed (B15).
- [ ] No secret in the code, in a public variable, in a log, in a URL or in an error message (B05).
- [ ] Every threat marked as "can happen" has a defense in the code and a passing negative test.
- [ ] Fail closed tested: with the dependency down (database, role, external service), the route denies.
- [ ] The answers in the spec's Security section point to the file of the check; none is just "ok" or "yes".
- [ ] A large change or a new provider: `docs/system/threats.md` reviewed.
- [ ] Rate limit on the login, sign-up, reset, OTP, email/SMS and AI routes the change touches (B02, B06).
- [ ] New dependency checked in the registry, with the output shown (B08).
- [ ] Output of the tests and of `gitleaks` shown before saying "done" (B16).
- [ ] First public launch: adapted ASVS L1 checklist (B01) and a ZAP baseline scan on staging (B16).

## Reviewer
`security-reviewer`. A new endpoint: also `back-api-reviewer`. Database or RLS: `data-reviewer`.
