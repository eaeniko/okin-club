# Module: Back end and API

Goes deeper into **Security** (who can do what) and **Errors and edge cases** for the server. Base: A04 (data layer, contract, errors, pagination), B03 (authorization), B04 (validation), B06 (idempotency, races, webhooks, rate limit).

## When to apply
- A new or changed Route Handler, Server Action, Edge Function, Worker or Hono/Express route.
- An incoming webhook (payment, email) or a call to an external API.
- Something that may only happen N times (coupon, seat, credit, invite) or that creates a charge, an email or an order.
- An API used by a mobile app or by third parties (contract).
- A job, queue or cron.

## Sections to paste into the spec

### Entry points
One row per route or action:

| Route or action | Who calls it | Validates with | Authorizes (session, role, owner or tenant) | Returns | Errors |
|---|---|---|---|---|---|

### Concurrency and repetition
- What happens with a double click, two open tabs or the network retrying the request?
- Is there a limit (uses, balance, stock, seats)? Which database rule guarantees it (constraint, conditional update)?
- Does it need an `Idempotency-Key`?

### Webhooks and integrations
- Which events come in? What does each one change in the database? How is the signature verified? How do we avoid processing the same event twice?

### Limits and slow work
- How many requests per minute would a normal person make here? (That defines the rate limit.)
- Is something slow (email, AI, report)? Does it go to a queue or a job?

### Contract
- Who consumes this API? Does the change only add fields? If it breaks something, which version lives alongside the old one?

### Filled-in example (create an appointment and pay the deposit in "Easy Booking")
> | Route or action | Who calls it | Validates with | Authorizes | Returns | Errors |
> |---|---|---|---|---|---|
> | `createAppointment` (Server Action) | logged-in customer | `z.strictObject({ serviceId, professionalId, startsAt })` | session; the service's salon accepts online booking | `{ id, startsAt, status }` | 400, 401, 409 time taken |
> | `POST /api/webhooks/payment` | payment provider | signature over the raw body | valid signature | a fast 200 | 400 invalid signature |
>
> **Concurrency:** two customers at the same time → `UNIQUE (professional_id, starts_at)`; the second one gets 409. The deposit amount comes from the database by `serviceId`, never from the body.
> **Webhook:** dedupe by `event.id` in the `processed_events` table; "paid" only through the webhook, never through the checkout's return page.
> **Limits:** 10 appointments per hour per customer. **Contract:** only the web app uses it; no version.

## Done when
- [ ] Each entry point follows: authenticate → validate → authorize the resource → execute → return only what is needed (A04, B15).
- [ ] Tests per route: success, no session (401), another user (403 or 404), invalid input (400 or 422), insufficient role (403).
- [ ] Limit rules guaranteed by the database and tested with parallel requests: only one gets through (B06).
- [ ] Webhook: signature over the raw body, dedupe by ID, tests for an invalid signature and a repeated event.
- [ ] Errors in `application/problem+json`, without stack or SQL (A04).
- [ ] Listings with a maximum `limit` and cursor pagination.
- [ ] Rate limit with a shared store on the sensitive routes.
- [ ] Public API: OpenAPI generated and up to date; an additive change or a new version.

## Reviewer
`back-api-reviewer` and `security-reviewer`. A new table or policy: `data-reviewer`.
