# 0001 Repository visibility and license

- Status: proposed <!-- change it to "accepted" after choosing -->
- Date: YYYY-MM-DD
- Related spec: none (a decision made when creating the project)

> Fill it in when you create the repository from the template. This ADR is a decision template: read
> the options, mark the choice under "Decision" and delete what does not apply.

## Context and problem
Where the code lives and who may reuse it. The visibility changes **which protections GitHub gives for
free**: a **private repository on the Free plan** has no rulesets, branch protection, environments,
secret scanning, push protection or CodeQL. The license decides whether other people may reuse the
code.

## Options considered

### A. Public (Free plan)
- Good: rulesets and protection of `main` on the server, secret scanning and push protection, CodeQL and
  dependency review for free, free Actions minutes on the standard runners.
- Bad: anyone sees the code (secrets never go into the repo anyway).
- Good for: study, portfolio, a library, a project with no business secret in the code.
- Before making an existing repo public: run `gitleaks git` over the whole history and rotate whatever
  shows up (`docs/runbooks/leaked-key.md`).

### B. Private + GitHub Pro
- Good: rulesets, branch protection, environments and auto-merge in a private repo; closed code.
- Bad: a monthly cost (check github.com/pricing). Secret scanning and CodeQL stay unavailable in a
  private repo of a personal account: gitleaks + CI remain the barrier.
- Good for: a business idea when the budget allows it.

### C. Private on the Free plan, with local protection (the kit's default)
- Good: free, closed code.
- Bad: nothing on the server stops a push to `main`. The protection is local and by discipline:
  - lefthook `pre-push` blocks a push to `main`/`master` (`scripts/block-push-to-main.sh`);
  - Claude Code rules (`.claude/settings.json`) deny a push to `main`/a force push and ask for
    confirmation on every `git push`; the kit's `guard.mjs` hook reinforces it;
  - CI (`ci`, `security`, `workflows-lint`, `spec-ref`) runs on every PR; merging only by you, with
    green CI, using `gh pr merge --merge` (merge commit, ADR 0002).
- Watch out: a manual `git push --no-verify` goes over the local hook. Don't use it.

## License
| Situation | License | Practical effect |
|---|---|---|
| Closed product/SaaS (private repo) | No open license: "all rights reserved" | Nobody may reuse it |
| Portfolio, example, small lib (public repo) | **MIT** | Any use, keeping the copyright notice |
| Lib with patent risk / corporate use | **Apache-2.0** | Like MIT + a patent grant |
| You want improvements to come back open | GPL-3.0 / AGPL-3.0 (includes use over the network) | Whoever distributes a derivative opens the code |

- A **public repo without a license** is not open source: others may look, but not reuse.
- Closed: optionally a `LICENSE` with "Copyright (c) YYYY Your Name. All rights reserved." and, in
  `package.json`, `"private": true` and `"license": "UNLICENSED"`.
- Open: generate the official text at choosealicense.com and save it as `LICENSE` at the root.
- This is not legal advice; with relevant revenue or a business customer, talk to a lawyer.

## Decision
Visibility: <A | B | C>, because <...>.
License: <none (all rights reserved) | MIT | Apache-2.0 | ...>, because <...>.

### Consequences
- Good, because <...>
- Bad, because <...>
- When to revisit: <e.g. when you start charging, when you invite another person, when you open the code>

## How to apply it (checklist after deciding)
In every case, in the repository's **Settings**:
- [ ] General → Pull Requests: only **Allow merge commits**, default message "Pull request title and
      description"; squash and rebase unchecked (ADR 0002); **Automatically delete head branches** on.
- [ ] Actions → General → Workflow permissions: **Read repository contents and packages
      permissions**; "Allow GitHub Actions to create and approve pull requests" **off**.
- [ ] Actions → General: require approval for PRs from forks ("Require approval for all external
      contributors"); "Require actions to be pinned to a full-length commit SHA" on (on a personal
      Free account: not verified that it works; turn it on and check).
- [ ] Code security: Dependabot alerts and security updates on.

If A (public) or B (Pro), apply the `main` ruleset in `docs/github/ruleset-main.json`:
```bash
gh api --method POST "repos/{owner}/{repo}/rulesets" --input docs/github/ruleset-main.json
```
(Or from the UI: Settings → Rules → Rulesets → New ruleset → Import a ruleset. The UI expects the JSON
exported by GitHub; if it refuses this file, use the command above.)
- The ruleset blocks deletion and force push on `main`, requires a PR with 0 approvals (alone, you
  cannot approve your own PR), merge commit (ADR 0002, no linear history), resolved conversations and
  the checks: `ci`, `gitleaks`, `dependencies`, `semgrep`, `actionlint`, `zizmor`, `spec-ref`,
  `pr-title`, `pr-commits`.
- Nobody has a bypass, not even you. Emergency: disable the ruleset, fix it, enable it again and record
  it.
- After setting up commit signing over SSH, add the rule `{ "type": "required_signatures" }` to the
  ruleset.
- If A (public): also turn on secret scanning, push protection, CodeQL (default setup) and Private
  vulnerability reporting in Settings → Code security.
