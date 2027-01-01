# Spec 018: a CI in parts, and two tests that do not depend on the speed

- **Size:** normal
- **Status:** done
- **Date:** 2027-01-01
- **System areas affected:** none of the site; the CI (`.github/workflows/ci.yml`) and `tests/e2e/`
- **Branch:** `chore/018-faster-ci`

## Modules applied
- [x] Infra and deploy: `specs/_modules/infra.md` (only "Pipeline" applies, below)

## Objective
On 2027-01-01 the `ci` of `main` took 37 minutes, 34 of them in the end-to-end tests, and its limit is 40: the next demos would not
fit. It also failed for 1 test of 1535 that depends on the speed of the machine, as the one of pull request #45 had. The owner
gets an answer sooner, and a red one means something.

## Out of scope
- Fewer tests, tests only for what changed, or trying a failed test again: a second try can hide a real flaw.
- More workers on each machine: more tests at once make each one slower, which is where these flaws come from.
- The other workflows, and the rules of `main` on GitHub.

## Acceptance criteria (testable)
- **AC-1:** The four parts together run the same tests as one run with no parts.
- **AC-2:** The `ci` check is green only when the checks and all four parts are green: one that fails, is cancelled or is skipped makes
  it red. The rule of `main` stays as it is.
- **AC-3:** The whole run takes at most 20 minutes on the pull request.
- **AC-4:** "On a phone a new row does not push the first task down" reads the place of the row after its movement: it passes when
  the reading comes 150 ms later, and with the old code that failed 5 of 5.
- **AC-5:** "The text of complete never has the color of its background" sees the flash on a page that stops for 200 ms at the click,
  in WebKit too, and still fails when there is no flash.

## Data and privacy
Not applicable: no personal data.

## Security (who can do what; abuse)
- Each job has the permissions it had (`contents: read`), and the new `ci` has none. No secret, no new action, the same pinned SHAs.
- No new surface on the site.

## Pipeline
- Only `ci.yml` changes. The deploy stays with Vercel's Git integration, and does not depend on this workflow.
- Cost: none, the repository is public. Each part installs and builds again, about 2 minutes of machine each.

## Errors and edge cases
- A part that fails does not stop the others: one run shows every failure.
- A new job that is not in the `needs` of `ci` would not hold a merge. The comment at the top of the file says so.

## Decisions
- **Four machines, split by Playwright (`--shard`).** It splits by file, with no list of files to keep by hand.
- **Each part builds the site**, in 18 seconds, instead of passing the build from one job to the next: fewer pieces, and no wait for it.
- **The steps of the setup are written twice.** A shared action would be one more file, for two uses.
- **The checks for a repository with no `package.json` or no lockfile are gone:** they came from the template, and the install fails by
  itself. The one for an exact version of pnpm stays.
- **No `plan.md`:** the owner approved the four points in the chat, and they are one workflow and two tests.
- **The flash is read at the moment it starts**, from the browser, and not in the first frame, which may come after its 90 ms.

## Open questions
None.
