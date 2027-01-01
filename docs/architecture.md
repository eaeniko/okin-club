# Architecture: the project's fixed principles ("constitution")

> This file says **how the project is built** and does not change with each feature. The AI reads it
> before any spec (Claude imports it in `CLAUDE.md`). A principle changed? Write an ADR in `docs/adr/`
> and only then update it here. What the system **does today** lives in `docs/system/`; what is going
> to change, in `specs/`.
>
> The default principles below hold until an ADR says otherwise.

## Product
- **What it is:** okin.club, the public front door of the Okin ecosystem: what Okin is, every app, the
  roadmap and the news, and, from MVP step 3, a waitlist (`docs/product.md`).
- **Who it is for:** everyone aged 13 and over (ADR 0004); the site collects no age data. Teenagers are
  likely to reach it, so the ECA Digital applies (`docs/privacy.md`).
- **Commercial?** No: Vercel Hobby (ADR 0005). It becomes commercial, and moves to Vercel Pro first,
  the day it shows an ad, a price, a paid plan or an affiliate link.
- **Product areas** (they become feature folders and files in `docs/system/`): `products`, `roadmap`,
  `news`, and `waitlist` from MVP step 3.

## Stack
Versions checked on the day the project was created; changing one takes an ADR. Exact versions: trail
item F1.3.

| Layer | Choice | ADR |
|---|---|---|
| Language / runtime | TypeScript, Node 26, pnpm 11 | — |
| Framework | Next.js 16 (App Router) + React 19, static first; Tailwind 4; Zod 4; languages without a library (`app/[lang]`) | 0005 |
| Database | None in MVP steps 1 and 2; the waitlist spec decides (Neon Postgres if it needs one) | 0005 |
| Authentication | None: okin.club has no login (the Okin ID is its own app, P-003) | 0005 |
| Hosting | Vercel, Hobby plan, Git integration | 0005 |
| Email | Resend, from MVP step 3, from `mail.okin.club` | 0005 |
| Tests | Vitest + Testing Library; Playwright for end-to-end | — |

## Performance
The site is the first impression of Okin, mostly on phones (ADR 0005, owner's priority).
- Every page prerendered at build time; Server Components by default; `"use client"` only in the
  smallest interactive component.
- No third-party script, font CDN or embed; fonts with `next/font` (at most 2 families; only `/th`
  has four, ADR 0007); images with `next/image`, width and height set; the logo as an optimized SVG.
- Targets on every page, on mobile: Lighthouse Performance ≥ 95, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- `next analyze` reviewed before every production deploy.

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
  English first, pt-BR through i18n from day one. Thai is on one page of its own, `/th`, and is not a
  language of the site (spec 016). A slug that comes from content (a post title) is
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
  (100 in any `.tsx` file), not counting blank and comment lines; up to 3 levels of `if`/loop; up to 4
  parameters; cyclomatic complexity (paths through a function) up to 12 and cognitive complexity (how
  hard it is to follow) up to 15; names of at least 2 characters (`_` excepted). Test files have no
  limit on file or function size. Magic numbers are checked in `src/**/*.ts`, not in `.tsx` or tests. A
  limit is exceeded: split the code, don't turn off the rule. Changing a limit takes an ADR.
- **Reuse without abstracting early:** a business rule (price, permission, limit) lives in one place from
  the first time. Code that only looks alike: on the 3rd repetition, extract it, in its own refactor PR,
  with the tests green before and after. Duplicating is cheaper than the wrong abstraction.
- **Constitution:** `node scripts/check-constitution.mjs` blocks what the linter does not see (a generic
  name, a barrel, a name outside kebab-case, a glossary term in Portuguese, a TODO without `P-NNN`).
- **Folder tree** (trail item F1.4). A folder marked "later" is created with the first file that
  needs it, never empty and never "for later".

```
okin-club/
├─ .github/              CI and security workflows, PR template, Dependabot
├─ docs/                 this file, system/, adr/, runbooks/, trail, pending items
├─ specs/                NNN-<slug>/spec.md + plan.md; _template/, _modules/
├─ content/              products.json, roadmap.json, news.json, checked with Zod in the build
├─ scripts/              repository checks (constitution, commit message, push guard) and the build in two
│                        passes (build-site.mjs, docs/system/site.md); link-cover.mjs draws the picture
│                        of a shared link; prototypes/ tools for the playable pages
├─ tests/                setup-dom.ts (Vitest setup for components), starts-with.ts, read-texts.ts
│                        (every text of a dictionary, with its path); e2e/ Playwright tests; e2e/plans/ the
│                        test plans
├─ ASSETS.md             every file somebody else made: where it came from and its license
├─ public/               files served as they are: ads.txt (AdSense authorization of the domain),
│                        link-cover-<lang>.png (the picture of a shared link), drawings/ (the drawings
│                        of the apps as files, written by a test: docs/system/site.md)
└─ src/
   ├─ app/               routes only: globals.css, icons, metadata files, the 404;
   │                     [lang]/ layout and pages, one tree for both languages (spec 001);
   │                     th/ the landing in Thai, with its own layout, fonts and texts, and
   │                     pieces of [lang]/_components/ (spec 016);
   │                     _components/ for a component only one route uses
   ├─ features/<area>/   products, demos, roadmap, news; waitlist from MVP step 3:
   │                     components/, server/ (import 'server-only'), schemas.ts (Zod)
   ├─ components/ui/     generic visual components            ┐ only when a second
   ├─ lib/               pure functions and constants named by  │ feature needs the
   │                     subject (format-date.ts)              │ same piece
   ├─ server/            (later) shared server-only code       ┘
   └─ env.ts             (later) the only reader of process.env (Zod)
```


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
- **okin.club today:** no API of its own. From MVP step 3, one Server Action for the waitlist; the public
  profiles (P-010) read the hub's API; a REST API only when a second caller exists (ADR 0005).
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
- **No database today** (ADR 0005): products, roadmap and news are files in the repository, validated
  with Zod at build time. If the waitlist spec adds one, the rules below apply from its first migration.
- Dates in UTC (`timestamptz`); money in integer cents or `numeric`; IDs as UUIDs (Okin root rule 1;
  UUIDv7 when a database comes in).
- Customer data has `owner_id`/`tenant_id` and the DAL (or RLS) filters by it.
- Collect the minimum; inventory and retention in `docs/privacy.md`.
- **Personal data flow** (update it when a new piece of data or a new provider comes in; it is the base
  of `docs/system/threats.md`). Every arrow that crosses a boundary (browser → server, server →
  provider) is a place to check.

```mermaid
flowchart LR
  U["Person (browser)"] -->|"IP, user agent (every visit)"| S["okin.club on Vercel (United States)"]
  U -->|"email (waitlist, MVP step 3)"| S
  S -->|"email, confirmation time (MVP step 3)"| E["Email: Resend (United States)"]
```

No database, metrics or third-party script today. A database for the waitlist (ADR 0005) adds an arrow
here and a row in `docs/privacy.md`, in the same pull request.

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
- Three separate environments: local, preview (fake data, protected) and production (trail items F2.1
  and F2.2, checked on 2026-12-20):

| Environment | Runs | URL | Who can open it |
|---|---|---|---|
| Local (development) | `pnpm dev` on the owner's machine | `http://localhost:3000` | that machine only |
| Preview (the trail's "staging") | Vercel, one deployment per pull request (ADR 0005) | the `*.vercel.app` URL in the pull request's Vercel check | the owner only: Vercel Authentication (Standard Protection) sends anyone without a login to the login page |
| Production | Vercel, on every merge into `main` | `https://okin.club` | everyone |

- `www.okin.club`, `okinclub.com.br`, `www.okinclub.com.br` and the Vercel project's own domain redirect to
  `https://okin.club` with a permanent 308, all set in the project's domain list (checked on 2026-12-21).
- The DNS is on Vercel's nameservers, without DNSSEC, until there is a login or a payment (ADR 0006).
- Staging is the preview: custom environments are a Vercel Pro feature. If a fixed staging address is
  ever needed, it is a `staging` branch with its own domain assigned to Preview (A24).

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
| Produto | `product` | an Okin app shown on the site, with who it is for and its state (available, in development, planned) | `features/products/` | `docs/system/products.md` |
| Novidades | `news` | short entries about what is new in Okin, kept as files in this repository | `features/news/` | `docs/system/news.md` |
| Lista de espera | `waitlist` | the people who asked for the launch notice (MVP step 3; email only) | `features/waitlist/`; a table only if its spec adds a database (ADR 0005) | `docs/system/waitlist.md` |
| Vitrine | `showcase` | the still picture of an app on the landing; a click opens its demo | `features/demos/<app>/` | `docs/system/products.md` |
| Demonstração | `demo` | the app to try, over the whole screen; saves nothing | `features/demos/<app>/` | `docs/system/products.md` |
| Efeitos | `effects` | the motion and the reactions, in three modes | `lib/effects/` | `docs/system/effects.md` |
| Ideias a caminho | `ideas` | what may come later, with no date | the page's dictionaries | `docs/system/site.md` |
| Tranquilo | `relaxed` | the mode where a bad day changes nothing | `features/demos/lit/` | `docs/system/products.md` |
| Folga | `rest` | a day kept for when things go wrong: it holds the streak and costs nothing; "rest day" on the screen in English | `features/demos/lit/` | `docs/system/products.md` |
| Desafio | `challenge` | the mode where a missed day has a cost, unless a rest covers it | `features/demos/lit/` | `docs/system/products.md` |
| Anotação | `note` | an idea kept in LIT that is not a task; it can become one | `features/demos/lit/` | `docs/system/products.md` |
| Pasta | `folder` | a group of notes in LIT; a note is in one or in none | `features/demos/lit/` | `docs/system/products.md` |
| Raridade | `rarity` | how hard an achievement of LIT is: common, rare or epic; never how many people have it | `features/demos/lit/` | `docs/system/products.md` |
| Seletor de idioma | `language-selector` | the button in the header that opens the list of languages | `app/[lang]/_components/` | `docs/system/site.md` |

"Roadmap" has no row on purpose: the word is the same in both languages, and the check would read the
English folder `features/roadmap/` as a Portuguese term. It means what comes next for each product, read
from `roadmap.json`.
