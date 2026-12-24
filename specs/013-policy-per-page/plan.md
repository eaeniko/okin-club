# Plan 013: a security policy for each page

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. One task at a time, with the `implementer` agent; steps use
> checkbox (`- [ ]`) syntax.

**Goal:** each address of the site gets a Content Security Policy with only the scripts it needs, and the build checks each one.

**Architecture:** `scripts/built-pages.mjs` knows the address of each built page; the error pages have none, because they answer anywhere.
`scripts/build-site.mjs` writes one list per address in `.site-build.json`; `next.config.ts` turns each list into a header rule. The general rule
comes first and the last rule that matches wins, as today with `/_next/static/`.

- **Spec:** `specs/013-policy-per-page/spec.md` (approved on 2026-12-24)
- **Branch:** `fix/013-policy-per-page`

## Global constraints
- Limits of `docs/architecture.md`: file 300 lines, function 60, 4 parameters, complexity 12, no one-letter names, no magic numbers in `src/**/*.ts`.
- `src/lib/security-headers.ts` does not change: same directives, same other headers. `MAX_POLICY_LENGTH` stays 8,000, now for each address.
- No new package. Code, comments and tests in English; a comment says only why. New test names start with `spec 013, AC-N:`; a test that stays keeps its name.
- Prettier does not format `scripts/` (kept as written, up to 110 columns); it formats `src/`, `tests/` and `next.config.ts`.
- Commits: Conventional Commits, no attribution lines. Stage by name, never `.env.example` nor the placeholders of the sandbox.

## Review focus
1. `/PT` and `/PT/Roadmap`: a 404 with the headers of a page. Its scripts run with no violation (Task 2).
2. The page table of the build and the pages of `src/lib/locales.ts` drift apart: the build stops (Task 1).
3. An address written as a pattern (`/:path*`) in `.site-build.json` would give one page's scripts to every address: refused (Task 1).
4. The home page gets the list of the Portuguese one by mistake: the build stops and names the address (Task 1).
5. A file of the build (`/_next/static/`) still gets one policy, with no hash (Task 2; the test exists).

## Tasks

### Task 1: one list per address, in the build and in the headers (AC-1, AC-2, AC-4, AC-5, AC-7)
**Files:** `scripts/built-pages.mjs`, `scripts/inline-script-hashes.mjs`, `scripts/shipped-policy.mjs`, `scripts/build-site.mjs`, `next.config.ts`.
Tests: `src/lib/build-site.test.ts`, `src/lib/inline-script-hashes.test.ts`, `src/lib/shipped-policy.test.ts`, `src/lib/next-config.test.ts`.

**Interfaces**
- `built-pages.mjs`: `PAGE_ADDRESSES: string[]` = `["/", "/pt", "/roadmap", "/pt/roadmap"]`, from one table of `{ route, address, language }`.
  `readBuiltPages(): { name: string, html: string, address: string | null }[]`. `address` is `null` for the error pages: `/_not-found`, `/_global-error`
  and, in the `pages` folder, `/404` and `/500`. Any other file throws `<route> has no address in scripts/built-pages.mjs.`
  Everything it refuses today is still refused, with the same words.
- `inline-script-hashes.mjs`: `scriptHashesByAddress(pages, addresses): { anyAddress: string[], byPage: Record<string, string[]> }`. `anyAddress`: the hashes of the pages
  with a `null` address. `byPage[address]`: the hashes of that page **and** of the error pages, once and in order. It has every address asked for, with only the
  error pages' hashes when no page is there. `inlineScriptHashes` and `compareScriptHashes` stay.
- `.site-build.json`: `{ buildId, scriptHashes: { anyAddress, byPage } }`. In the first pass every list is empty, and every address is there.
- `shipped-policy.mjs`, `coversAddress`: besides `<folder>/:path*`, it understands an exact address made of letters, digits, `_`, `-` and `/`, compared without letter case.
  Any other form still throws.
- `next.config.ts`: rules in this order: `/:path*` with `anyAddress`; each address of `byPage` with its list; `/_next/static/:path*` with none.
  The schema: `anyAddress` and each list keep the regex of today; the keys of `byPage` are a `z.enum` of the addresses of the site (`LOCALES` × `SITE_PAGES`, by
  `pagePath`), so a missing page and an unknown one are both refused. With no file: every address with an empty list.

**Steps**
- [x] Tests first, and watch each one fail for the right reason:
  - `shipped-policy.test.ts`: `/about` leaves the list of unknown forms, and `/about(.*)` and `/files/*` join it. New: with the rules `/:path*`, `/`, `/pt`, the address `/`
    gets the one of `/`, `/pt` and `/PT` the one of `/pt`, and `/pt/xx` and `/ptx` the general one.
  - `inline-script-hashes.test.ts`: two pages and an error page, with one script in common → each page has its own and the error page's, never the other's; `anyAddress` has only the
    error page's; an address with no page has only the error page's.
  - `next-config.test.ts`: the sources in order; the policy of each address has its own hashes and not the others'; `/_next/static/:path*` has none. The bad hashes of today are refused
    in `anyAddress` and in a page. A file without `/pt`, one with `/:path*` and one with `/about` are refused.
  - `build-site.test.ts`: the fake build writes a different script in each page, and one header rule per list. The tests of today still hold. New: the build stops and names
    `/` when its rule has the list of `/pt`; it stops and names `/en/about` when that page is built (AC-5); it stops with `too long` and the address
    when a page has more scripts than fit; a build that passes prints one line per address, with the number of scripts and of characters (AC-7).
- [x] The code. `build-site.mjs` compares the two passes address by address and checks the policy that ships for each page address and for `/no-such-page` (any other
  address). At the end, one line for each, in this form: `Content Security Policy of /pt: 64 inline scripts, 3625 of 8000 characters.`; for `/no-such-page` it says `any other address`.
- [x] The comment on `MAX_POLICY_LENGTH` loses the old number: it says that the ceiling is for one address and that the build prints the size of each.
- [x] `sh scripts/run-scripts.sh lint format:check typecheck test` passes. Delete `.site-build.json` first if its old form stops `next typegen`.
- [x] Commit: `fix: give each page a security policy of its own`

### Task 2: the browser and the server agree (AC-1, AC-2, AC-3, AC-6)
**Files:** `tests/e2e/security-headers.spec.ts` only.
- [x] `spec 013, AC-1:` for each of the four pages: the policy has every hash of the scripts in the HTML it answered (use `inlineScriptHashes`), and none that is only in another page.
- [x] `spec 013, AC-2:` `/xx`, `/pt/xx` and `/robots.txt` have the same policy, with every hash of the 404 and none that is only in one of the four pages.
- [x] AC-6: the test of the headers also counts the policies of the answer: exactly one. Add `/robots.txt`, `/PT` (404) and `/ROADMAP` (200) to its list.
- [x] AC-3: the test "runs its own scripts and refuses an added one" also runs on `/roadmap`, `/pt/roadmap`, `/PT/Roadmap` and `/ROADMAP`.
- [x] Build with `pnpm build`, run the whole file in Chromium. Then prove that the tests bite: with the rule of `/pt` out of `next.config.ts` and a new build, AC-1 and AC-3 of `/pt` fail.
  Put the rule back and build again.
- [x] Commit: `test: check the policy of each address in the browser`

### Task 3: documents and closing (done by the session)
- [x] `docs/system/site.md` ("Response headers and the build in two passes"), the row of `docs/system/threats.md`; the row P-076 leaves `docs/pending.md`.
- [x] Reviewers: `security-reviewer`, then `quality-reviewer`. Each finding fixed or answered.
- [x] `pnpm build`, the whole `pnpm test:e2e` in Chromium, `node scripts/check-constitution.mjs`, `pnpm lint:dup`, and ESLint in a fresh copy.
- [x] `specs/README.md`: done. Journal, handoff, and the commands for the push and the pull request (`Back-end: does not touch`).
- [ ] After the merge: the policy of each address on okin.club, compared with the scripts of its page.
