# Spec NNN: <short title>

<!--
Spec template. Copy it to specs/NNN-<slug>/spec.md and fill it in.
- Write in short, verifiable sentences. What does not apply: write "not applicable: <reason>",
  don't delete the section (this also holds for Security: the heading stays, the content becomes one line).
- Every rule that matters becomes an acceptance criterion WITH a test. A rule that does not become a test, the agent forgets.
- No secret, internal URL or real personal data (use fake examples).
-->

- **Size:** <normal | large> <!-- mini uses no spec. Login, money, personal data, database and deploy are never mini. -->
- **Status:** draft <!-- draft | approved | in progress | done | abandoned -->
- **Date:** YYYY-MM-DD
- **System areas affected:** <e.g. account, appointments> (they become `docs/system/<area>.md`)
- **Branch:** `feat/NNN-<slug>`

## Modules applied
<!--
Mark the areas the change touches (required for size "large"; in doubt, mark it).
For each one, paste at the end of this spec the sections of specs/_modules/<area>.md, under "## Module: <area>".
-->
- [ ] Security: `specs/_modules/security.md`
- [ ] Privacy (LGPD): `specs/_modules/privacy.md`
- [ ] Front end and UX: `specs/_modules/front-ux.md`
- [ ] Back end and API: `specs/_modules/back-api.md`
- [ ] Data: `specs/_modules/data.md`
- [ ] Infra and deploy: `specs/_modules/infra.md`
- [ ] Mobile: `specs/_modules/mobile.md`
- [ ] AI inside the app: `specs/_modules/ai.md`

## Objective
<The problem and for whom, in 2 or 3 sentences. Why now.>

## Out of scope
- <what this change does NOT do, so nobody implements it "as a bonus">

## Acceptance criteria (testable)
<!-- Each criterion has an ID. The test name or a comment in it cites the ID (e.g. "AC-2"). -->
- **AC-1:** Given <situation>, when <action>, then <observable result>.
- **AC-2:** <...>

## Data and privacy
- **Personal data involved:** <which fields; "none" is a valid answer>
- **What each one is for (purpose) and legal basis:** <see docs/privacy.md>
- **Where they live and for how long:** <service, country, retention>
- **Who accesses them:** <...>
- **Does it go to third parties (AI, analytics, email, payment)?** <yes/no; which>
- Update `docs/privacy.md` if a new piece of data or a new provider shows up.

## Security (who can do what; abuse)
<!--
Each answer points to the file where the check lives (e.g. src/features/invites/server/dal.ts). "Ok" and "yes" don't count.
Don't know? Write "I don't know" and run a short test before approving (write it down in research.md, in this folder).
No trigger of specs/_modules/security.md? Keep this heading and replace the content with one line
with the reason: "Security and data: not applicable, no trigger (<why>)". The quality-reviewer
checks that line against the files the PR changed.
-->
**Who can do what**
| Action | Anonymous | User (owner) | Another user | Admin |
|---|---|---|---|---|
| <e.g. view appointment> | no (401) | yes | no (404) | yes |

- **New surface:** <routes, Server Actions, webhooks, uploads, external calls>
- **Abuse:** <how someone would use this for harm or to run up costs (repetition, volume, negative
  value, another user's ID, prompt injection) and what stops it>
- **What if a bot calls this 10 thousand times, out of order, with someone else's ID?** <what happens and the file that stops it>
- **If it fails:** <if reading the role, the database or the external service fails, the route denies (fails closed). What does the user see?>
- **New permissions:** <what and why> → record them in `docs/system/permissions.md`
- **Applicable risks (IDs):** <e.g. A01/API1 access to another user's resource; API4 unrestricted consumption>
- **Required negative tests:** no login → 401; another user → 403/404; invalid input → 400;
  <race: N parallel requests → 1 success, if there is a limit or money>

## Errors and edge cases
- <empty input, huge input, input with strange characters>
- <the network drops halfway; double click; external service down>
- <what the user sees on each error (a generic message, no internal detail)>

## Decisions
- <decision made and why, with the alternatives discarded>
- <a decision hard to undo? then also an ADR in docs/adr/>

## Open questions
- <what is still to be decided before approving; empty = ready for approval>

<!-- Paste below the sections of the marked modules:
## Module: <area>
...
-->
