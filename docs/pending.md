# Pending items

Everything that was left open and **not** resolved in the task where it showed up: a flaw seen in
passing, a decision nobody made, a missing test, something that could not be checked. So nothing gets
lost between one session and the next.

Last number used: P-000

## Rules
- **Last number used:** update the line above whenever a row is added; it never goes down.
- **Fixed number:** P-001, P-002... Never reuse a number, not even one of an item deleted by mistake:
  the next one is the "Last number used" line above plus one.
- **When closing a task:** what was left open becomes a row here. The PR cites the number in "Out of this PR".
- **When starting a task:** check whether it resolves any item. If it does, say which.
- **Do not fix in passing.** An item that is not part of the current task stays here until it has its
  own task (the diff stays in the requested scope).
- **A resolved item leaves the table** in the PR that resolves it; the PR lists it under
  `Pending items resolved`. To find a deleted item: `git log --oneline -S "P-NNN" -- docs/pending.md`
  (shows the commit that created it and the one that deleted it).
- **Only the project owner approves deleting a row**, in the current message; the deletion goes in
  the PR that resolves the item. The AI proposes; it does not delete alone.
- **In doubt between two types, it is "Security flaw".** And the "Security?" column says "yes" for any
  item that touches security, whatever its type (e.g. a "Missing test" for authorization).
- **Deadline:** every item has a fix-by date. A security flaw follows the fix deadlines (critical and already
  exploited: same day; high: 7 days; the rest: 30). For the others, the owner decides.
- **Security flaw open in production:** the row is in **bold** and the AI says so right away, without
  waiting for the end of the task.
- **Public repository:** an open security flaw is **not** described here. The row is only
  "P-NNN: reserved (security)", with type, "Deadline" and "Security? yes". The detail goes to a
  private place (a draft GitHub security advisory, under Security → Advisories, or the private `docs/`
  of the root folder). After the fix is in production the row leaves; the PR lists it only as
  "P-NNN: reserved (security)" (a PR is public while open), and the description goes in the published
  advisory. Reason: a list of open flaws in a public repository is a map for whoever attacks.
- No secret, internal URL or real personal data. Describe the problem, not the recipe to exploit it.

## Types
- **Security flaw:** someone can see, change or spend what they should not.
- **Flaw:** a bug that is not about security.
- **Pending decision:** you still have to choose something.
- **Missing test:** the code exists, but nothing proves it works.
- **Not verified:** it could not be checked (e.g. it only happens in production).
- **kit:** something the kit must fix, raised from this project (the fix goes to the kit, not here). When the
  kit records it, the row can leave. A "Security? yes" kit item is still open in the kit when its row leaves:
  the PR lists it only as "P-NNN: reserved (security)".

## Table

| No. | Pending item | Type | Security? | Seen in | Where to fix | Deadline |
|---|---|---|---|---|---|---|

<!-- Examples (not pending items; copy the format):
| P-000 | export route without a call limit | Security flaw | yes | YYYY-MM-DD, PR #12 | `src/server/export.ts` | 7 days |
| P-000 | reserved (security) | Security flaw | yes | YYYY-MM-DD | (private) | same day |
-->
