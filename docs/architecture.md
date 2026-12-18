# Architecture: the project's fixed principles ("constitution")

> This file says **how the project is built** and does not change with each feature. The AI reads it
> before any spec (Claude imports it in `CLAUDE.md`). A principle changed? Write an ADR in `docs/adr/`
> and only then update it here. What the system **does today** lives in `docs/system/`; what is going
> to change, in `specs/`.
>
> Fill in the `<...>` fields. The default principles below hold until an ADR says otherwise.

## Product
- **What it is:** <one sentence>
- **Who it is for:** <audience; if people under 18 may use it, say so here (it changes privacy, see `docs/privacy.md`)>
- **Commercial?** <yes/no> (it decides the hosting plan; Vercel Hobby, for example, does not allow commercial use)
- **Product areas** (they become feature folders and files in `docs/system/`): <e.g. account, subscriptions, projects>

## Stack
Versions checked on the day the project was created; changing one takes an ADR.

| Layer | Choice | ADR |
|---|---|---|
| Language / runtime | TypeScript, Node 26, pnpm 11 | — |
| Framework | <e.g. Next.js 16 (App Router) / Hono / Expo> | <0003> |
| Database | <e.g. Postgres on Supabase> | <0004> |
| Authentication | <e.g. Supabase Auth / Better Auth> | <0005> |
| Hosting | <e.g. Vercel / Cloud Run / Cloudflare> | <0006> |
| Tests | <e.g. Vitest + Playwright (web/API) / jest-expo (Expo)> | — |

## Structure
A modular monolith.

- **One app, one deploy**, split into **areas** (features). A monorepo only when there are 2+ apps that
  really share code (e.g. web + mobile).
- **Three layers, dependencies in one direction only:** routes/entry → `features/<area>` → shared
  (`components/ui`, `lib`, `server`). A feature does **not** import another feature; the shared piece
  moves up to `lib/` (only when the second feature needs it).
- **Server × browser:** every access to the database, a secret or an external API lives in a server-only
  module (in Next: `import 'server-only'`). None of it goes into a client component.
- **Configuration:** a single file (e.g. `src/env.ts`) validates the environment variables at startup;
  the rest of the code imports from it and never reads `process.env` directly.
- **Language:** all code in English: identifiers, files, folders, routes (URL segments), tables and
  columns, comments and test names. Specs, docs, commits and PR titles in English too. Product UI in
  English first, pt-BR through i18n from day one. A slug that comes from content (a post title) is
  data, not code, and stays in the language of the text. The term → name pairs are in the "Glossary"
  section below.
- **Names:** they say the intent and can be searched (`calculateShippingFee`, never `calc`, `data`,
  `handle`); no one-letter names; no magic numbers (a named constant: `UPLOAD_LIMIT_MB = 10`). Files and
  folders in `kebab-case`; the name says the subject (`format-currency.ts`), never
  `utils.ts`/`helpers.ts`/`common/`. No barrel `index.ts`. One concept per file. Tests next to the file
  (`x.test.ts`); e2e in `tests/e2e/` and Playwright plans in `tests/e2e/plans/`.
- **Comments:** only the why (a decision, a constraint, `P-NNN`), never what the code already says. No
  commented-out code: Git keeps the history.
- **A modular monolith is not monolithic code:** one app and one deploy, yes; a file, function or module
  that does everything, no. Limits (the linter enforces them): files up to 300 lines, functions up to 60
  (100 in a screen), up to 3 levels of `if`/loop, up to 4 parameters. A limit is exceeded: split the
  code, don't turn off the rule. Changing a limit takes an ADR.
- **Reuse without abstracting early:** a business rule (price, permission, limit) lives in one place from
  the first time. Code that only looks alike: on the 3rd repetition, extract it, in its own refactor PR,
  with the tests green before and after. Duplicating is cheaper than the wrong abstraction.
- **Constitution:** `node scripts/check-constitution.mjs` blocks what the linter does not see (a generic
  name, a barrel, a name outside kebab-case, a glossary term in Portuguese, a TODO without `P-NNN`).
- <The project's real folder tree, after the stack's generator.>

## Data access and API
- **Every read and write goes through the area's data access layer (DAL)**, which always follows the
  order: **authenticate → validate the input (a schema, e.g. Zod) → authorize the specific resource (is
  it the owner? the same tenant?) → execute → return only what is needed (a minimal DTO)**.
- Protecting the page does not protect the action: every Server Action / API route checks on its own.
- The `userId`/`tenantId`/role comes **from the session**, never from the request body.
- Important business rules (price, balance, permission, order state) in **testable pure functions**,
  apart from the framework.
- **API style by the question "who calls it?":** the app's own screens → thin Server Actions;
  third-party webhooks → a route that validates the signature; mobile app/third parties → REST with an
  OpenAPI contract generated from the schemas.
- **Errors** in the RFC 9457 format (`application/problem+json`): no stack trace, SQL or internal
  message for the client. Details only in the server log.
- **Lists** with a maximum limit and cursor pagination. **API changes are additive only**; breaking the
  contract = a new version.
- **A POST with a side effect** (charge, email, order) accepts an idempotency key; a webhook is
  deduplicated by the event ID.
- **No abstraction "for the future":** an interface, a generic repository or a factory only with a
  second real implementation or a test that needs it.

## Data
- Migrations versioned in the repository; **additive only** within the same deploy (expand/contract); a
  migration runs **before** the code that depends on it.
- Dates in UTC (`timestamptz`); money in integer cents or `numeric`; IDs <e.g. UUIDv7>.
- Customer data has `owner_id`/`tenant_id` and the DAL (or RLS) filters by it.
- Collect the minimum; inventory and retention in `docs/privacy.md`.
- **Personal data flow** (update it when a new piece of data or a new provider comes in; it is the base
  of `docs/system/threats.md`). Every arrow that crosses a boundary (browser → server, server →
  provider) is a place to check.

```mermaid
flowchart LR
  U["Person (browser or app)"] -->|"<e.g. email, name>"| S["App server"]
  S -->|"<e.g. everything>"| DB[("Database: <provider, region>")]
  S -->|"<e.g. email>"| E["Email: <provider>"]
  S -->|"<e.g. events without identification>"| M["Metrics: <provider>"]
```

## Security
A summary; the details per area are in `specs/_modules/`.

- Deny by default; server-side authorization on every route/action, with a negative test
  (no login → 401; another user → 403/404; invalid input → 400).
- Secrets only on the server and in the platform's vault; never in a public variable, URL, log or the
  repository.
- A new dependency only after checking that it exists, its exact name, its age and its license.
- Production only by a human action; a preview never uses the production database or keys.

## Operations
The essentials of the twelve-factor app.

- Config through environment variables; stateless processes (session in the database/cookie, never in
  memory); structured logs on stdout, with no secret and no unnecessary personal data.
- Slow work (email, AI, report) outside the request: a queue or an idempotent job.
- Cache only public data, or with a key that includes the user/tenant.
- Three separate environments: local, preview (fake data, protected) and production.

## Quality
- TDD: a failing test first, then the code. Every acceptance criterion of the spec has a test.
- Before saying "done": `pnpm lint`, `pnpm typecheck` and `pnpm test` passing, with the output shown.
- Reuse before creating: look for something similar in the project before writing a new file.

## Glossary
The pt-BR term is the word the owner uses and the one the pt-BR translation of the UI shows. The English
name is used in the code, the database, the routes, the English UI and the docs. A concept never has two
names in the code. A new term: the owner picks the pt-BR word; the AI proposes the English name and waits
for the ok. `scripts/check-constitution.mjs` reads the **first column** of this table.

| Term (pt-BR) | Name in code and UI (en) | Meaning | Folder and table | Doc |
|---|---|---|---|---|
| <e.g. Projeto> | <`project`> | <what it is for the user> | <`features/projects/`, `projects`> | <`docs/system/projects.md`> |
