# NNNN Short title: the problem solved and the solution chosen

<!--
ADR (Architecture Decision Record) template, MADR 4.0 format.
How to use it:
- Copy this file to docs/adr/NNNN-slug.md (next free number, 4 digits).
- One ADR per decision that is hard to undo: database, authentication, hosting, API style,
  multi-tenant, license, replacing a core library.
- After "accepted", do NOT edit the content. Changed your mind? Write a new ADR that says
  "Supersedes NNNN" and change only this one's Status to "superseded by MMMM".
- No secret, internal URL or personal data.
-->

- Status: proposed <!-- proposed | accepted | rejected | superseded by MMMM -->
- Date: YYYY-MM-DD
- Related spec: <specs/NNN-slug or "none">
- Supersedes: <ADR NNNN of YYYY-MM-DD, or "none">
- Review on: <date or trigger>

## Context and problem
<2 or 3 sentences. Which problem needs a decision and why now? If it helps, write it as a question.>

## Decision drivers
<!-- Optional. What weighs: cost, security, simplicity, deadline, learning. -->
- <driver 1>
- <driver 2>

## Options considered
- <option 1>
- <option 2>
- <option 3>

## Decision
Chosen option: "<option>", because <short justification>.

### Rejected alternatives (don't reopen without a new fact)
- <option>: <why it was rejected>
- <if the owner changed Claude's recommendation: what and why>

### Consequences
- Good, because <...>
- Bad, because <...>
- When to revisit: <a concrete trigger, e.g. "more than 1,000 users" or "cost above US$ 20/month">

### Confirmation
<!-- Optional. How to know the decision is being followed (test, lint, CI check, review). -->

## Pros and cons of the options
<!-- Optional. Useful when the choice is not obvious. -->
### <option 1>
- Good, because <...>
- Bad, because <...>
