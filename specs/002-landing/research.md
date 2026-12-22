# Research for spec 002

## Can the site drop `'unsafe-inline'` for scripts and stay static? (P-033)
- **What I tested:** whether the inline scripts Next.js writes in a static page are the same from one build to
  the next. If they are, their hashes can go in the Content Security Policy.
- **How:** on 2026-12-21, `next build` twice in a row on this branch (Next.js 16.5.2, no code change), then a
  throwaway script that took the SHA-256 of every inline script in `.next/server/app/{en,pt,_not-found}.html`.
- **Result:** `en` and `pt` have 11 inline scripts each (about 18.6 KB), the 404 has 6. Between the two builds
  only one script per page changed, and it is the one that carries the build ID (random by default). No page has
  a `style` attribute.
- **What the Next.js guide says** (`node_modules/next/dist/docs/app/guides/content-security-policy.md`): a nonce
  makes every page dynamic; the hash option (`experimental.sri`) is experimental and puts `integrity` on the
  JavaScript files, not on the inline scripts.
- **Second test, same day, with the code of Task 1:** with one build ID in both passes the hashes are equal (27 for the
  whole site). In Chromium, `/`, `/pt`, `/xx` and `/PT` load with no violation and an added inline script does not run.
- **What was left uncovered (first test):** the policy was not run in a browser, and not on Vercel, where the build may add
  its own values to the page. The browser part is done (above); Vercel is still to check on the first preview. If the hashes differ there, the plan stops and
  comes back to the owner.
- **Answer that goes into the spec:** use the same build ID (`generateBuildId`) in two passes of the build: the
  first pass gives the hashes, the second writes them in the headers, and a check compares the two and fails the
  build if they differ.

## What does Vercel's adapter change in the built pages? (P-033)
- **What happened:** the build on Vercel sets `NEXT_ADAPTER_PATH`, and then Next.js 16.5.2 writes the pages in
  `.next/server/route-cache/APP_PAGE/<hash>/$/` instead of `.next/server/app/`. The build script looked only in the
  second folder.
- **How it was reproduced:** on 2026-12-22, `pnpm build` with a throwaway adapter that only logs what it receives.
  It stopped with "No page found".
- **Result with the fix:** with and without the adapter, `en`, `pt` and the 404 are found and the policy has the 76
  hashes of the final pages. The adapter runs in both passes; the second one receives the header rules with the
  hashes, and Chromium loads that build with no violation.
- **Still to be seen on the first preview:** that Vercel's own adapter leaves the pages as built, and that the
  header reaches the browser whole (about 4.3 KB) and once, on the pages and on `/_next/static/`.

## Can the policy ask for Trusted Types? (P-037)
- **How:** on 2026-12-22, Chromium with `require-trusted-types-for 'script'` added to the policy of `/` and `/pt` (local build, header changed only in the test).
- **Result:** both pages load with no violation, but no demo opens: Turbopack's loader gives a plain text to `script.src` (`TrustedScriptURL`), so the download fails.
- **Answer that goes into the spec:** not adopted, because it needs an exception. Try again when Next.js names a Trusted Types policy for its loader.

## Does the Vercel Hobby plan accept donation links? (P-047)
- **What I checked:** a web search on vercel.com and community.vercel.com, on 2026-12-21.
- **Result:** the [Terms of Service](https://vercel.com/legal/terms) limit Hobby to "personal or non-commercial"
  use and do not mention donations. Community posts quote the old Fair Use Guidelines ("asking for donations is
  not commercial") and say that the line left the page; the same guidelines counted "any method of requesting or
  processing payment from visitors" as commercial
  ([thread](https://community.vercel.com/t/donations-on-the-hobby-plan/50665)). ADR 0005 still repeats the old line.
- **What was left uncovered:** I read search summaries, not the pages themselves; there is no current official
  answer.
- **Answer that goes into the spec:** no donation link in this spec. It waits for an answer from Vercel (P-047).
