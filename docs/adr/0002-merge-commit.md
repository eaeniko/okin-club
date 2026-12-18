# 0002 Close the PR with a merge commit: one commit per small thing on `main`

- Status: accepted
- Date: 2026-11-17
- Related spec: a kit decision (`okin-kit`, `_specs/v1.6.4-merge-commit`), inherited by every project created from the template
- Supersedes: none (before, the template used squash without an ADR)
- Review on: if the history of `main` gets hard to read, or when another person joins the project

## Context and problem
Every change enters `main` through a PR. The question is **how the PR becomes history**: as a single commit, or with the branch's small commits? The owner wants one commit per small thing, to audit the history commit by commit and find with `git bisect` the exact change that broke something.

## Decision drivers
- Granularity and auditing (the main one).
- Knowing, by looking at `main`, where each PR starts and ends.
- Undoing a whole feature with one command.
- Little extra process for someone working alone with Claude.

## Options considered
- Squash merge
- Rebase merge
- Merge commit

## Decision
Chosen option: "merge commit", because it keeps the small commits **and** marks the PR on `main` with a merge commit.

How it works:
- Always through a PR; with green CI, the owner runs `gh pr merge --merge`.
- In the repository, Settings → General → Pull Requests: only **Allow merge commits**, default message **Pull request title and description**; squash and rebase unchecked.
- The PR title follows Conventional Commits (check `pr-title`) and goes into the merge commit; the body cites the spec (check `spec-ref`).
- Each commit of the branch also follows Conventional Commits and does one thing only: all of them land in `main` (check `pr-commits`, which runs `scripts/check-pr-commits.sh`).
- Finding a bug: `git bisect start --first-parent` walks only the merges (one per PR, all tested by CI); once the PR is found, go down into it. A commit in the middle that does not run: `git bisect skip`.
- Undoing a whole PR: `git revert -m 1 <merge>`.
- The `main` ruleset (`docs/github/ruleset-main.json`): only the `merge` method allowed, **without** "Require linear history" (it blocks merge commits).

### Rejected alternatives (don't reopen without a new fact)
- Squash merge: joins the branch into a single commit and loses the granularity, which is the reason for the decision.
- Rebase merge: keeps the commits, but the PR's mark on `main` disappears (you cannot see where a PR starts nor revert the feature with one command).

### Consequences
- Good, because `main` keeps each small step and each PR stays marked; bisect finds the PR and then the commit.
- Good, because reverting a whole feature is one command (`git revert -m 1`).
- Bad, because the history gets bigger, and every commit message has to be good (`pr-commits` checks the format, not the content).
- Bad, because CI tests the whole PR (the last commit together with `main`), not each commit. That **each** commit passes the tests is discipline, not a guarantee; `--first-parent` works around it.
- Bad, because **a secret committed and deleted in the next commit stays in the history of `main`** (with squash, it disappeared). gitleaks scans every commit of the PR; if one slips through, follow `docs/runbooks/leaked-key.md`: revoke and rotate first.
- `pr-commits` (like every `pull_request` job) runs the workflow and the script in the PR's own version: it checks discipline, it does not stop someone who edits the check itself. A PR that touches `.github/workflows/` or `scripts/check-*` needs a careful read before the merge.
- With the strict mode of the checks in the ruleset, the PR's "Update branch" button creates a `Merge branch 'main' into ...` commit, which also lands in `main` (`pr-commits` accepts it). It is expected noise, not an error.
- `fixup!`, `squash!` and `amend!` must not reach `main`: fold them before the merge with `git rebase -i --autosquash <base>` **on your branch** and `git push --force-with-lease` (never on `main`).
- When to revisit: history unreadable in practice, or another person joining the project.

### Confirmation
- The `pr-title` and `pr-commits` checks in the CI of every PR (`.github/workflows/spec-ref.yml`).
- `gh api repos/YOUR_USER/<repo>/rules/branches/main` shows the `pull_request` rule with `allowed_merge_methods: ["merge"]` (when there is a ruleset; the `/rulesets` list does not include the rules).
- `git log --first-parent main` shows one merge per PR.

## Pros and cons of the options
### Squash merge
- Good, because `main` gets one commit per PR, and only the title needs a good message.
- Bad, because it loses the small commits (no auditing or bisect inside the PR).
### Rebase merge
- Good, because it keeps the commits and the history is linear.
- Bad, because it does not mark the PR and it changes the SHA of the commits on `main`.
### Merge commit
- Good, because it keeps the commits and marks the PR.
- Bad, because the history is bigger and each commit needs a good message.
