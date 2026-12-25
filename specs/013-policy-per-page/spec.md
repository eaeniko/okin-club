# Spec 013: a security policy for each page

- **Size:** normal
- **Status:** done (approved and finished on 2026-12-24)
- **Date:** 2026-12-24
- **System areas affected:** site (`docs/system/site.md`)
- **Branch:** `fix/013-policy-per-page`
- **Resolves:** P-076

## Modules applied
None pasted: no personal data, form, route or provider. The security reviewer reads the change, because it rewrites a protection.

## Objective
The Content Security Policy tells the browser which scripts may run. Today one list serves the whole site: every page carries the
hashes of all the others, in both languages. It has 7,621 characters, and the build stops at 8,000, so the next text on the landing
(the vote, spec 012) would break the build. Each page gets a list of its own: shorter and stricter.

## Out of scope
- Any change a visitor can see.
- A nonce, `experimental.sri`, or fewer inline scripts per page.
- The other directives and the other headers. Spec 012 decides what the vote needs.

## How it works
| Address | Scripts its policy allows | Today | After |
|---|---|---|---|
| `/` and `/pt` | the page's own, and those of the error pages | 7,621 | about 3,600 each |
| `/roadmap` and `/pt/roadmap` | the page's own, and those of the error pages | 7,621 | about 1,500 each |
| any other address | those of the error pages (404 and 500) | 7,621 | about 760 |
| `/_next/static/…` | none | 169 | 169 |

The error pages are on every list because an error can answer at any address, and because Next.js ignores letter case when it picks
the headers: `/PT` is a 404 that gets the headers of `/pt`.

## Acceptance criteria (testable)
- **AC-1:** Given the four pages, when each one is requested, then its policy allows the scripts of that page and of the error pages,
  and no script that only another page has.
- **AC-2:** Given any other address (`/xx`, `/robots.txt`), when it is requested, then its policy allows only the scripts of the error pages.
- **AC-3:** Given the four pages, `/xx`, `/PT`, `/PT/Roadmap` and `/ROADMAP`, when each one opens in a browser, then its own scripts run with
  no violation, and a script added to the page does not run.
- **AC-4:** Given a build, when the policy of an address misses a script, has one too many, or passes 8,000 characters, then the build
  stops and names the address.
- **AC-5:** Given a new page that nobody gave an address in `scripts/built-pages.mjs`, when the site is built, then the build stops and names it.
- **AC-6:** Given any address, when it is requested, then it gets exactly one policy, and the other security headers are the ones of today.
- **AC-7:** Given a build that passes, when it ends, then it prints how many scripts and characters each address has, so the growth is seen early.

## Data and privacy
- **Personal data involved:** none. Nothing new is collected or sent.

## Security (who can do what; abuse)
Same visitors, same addresses, no new surface and no new permission. What changes is who may run what:
- **Stricter:** a page no longer accepts the scripts of the others. `'unsafe-inline'` stays refused by the schema in `next.config.ts`.
- **If it fails:** closed. A page with no list of its own keeps the list of the error pages: its scripts do not run, and nothing else does.
  The build catches it first (AC-4, AC-5).
- **Required negative tests:** AC-3 (an added script), AC-4 and AC-5 (the build stops).

## Errors and edge cases
- **An address with letters written as codes** (`/%70t` is `/pt`): the server sends the page, but the rule of `/pt` does not match, so it
  gets the list of the error pages. The text can be read and the scripts do not run. Accepted: no link points there.
- **Vercel picks the headers with its own server.** Tested on a copy of the build with `next start` on 2026-12-24. On Vercel: the owner opens
  a demo on the preview, and after the merge each address of okin.club is compared with the expected list.
- **A future `next/link`:** the browser keeps the policy of the first page. It still works, because a page opened that way runs no inline script.

## Decisions
- **One list per address (chosen).** The home page can more than double before the ceiling.
- **Raise the ceiling: refused.** Many servers and proxies refuse a header over 8 KB, and the page would not open for some people.
- **A nonce: refused.** It makes every page run code on each visit, against ADR 0005 (static first).
- **`experimental.sri`: refused.** It is still experimental, and a landing in production is no place to try it.
- **An unknown page stops the build,** instead of joining the common list in silence: that list goes with every address.
- **Two more stops, from the security review (2026-12-24):** a page rendered on each visit (AC-5), and a header rule that no check of the build covers (AC-4).

## Open questions
None.
