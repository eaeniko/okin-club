# Specs (spec-driven development)

Every change with logic starts from a spec you approved. This file is the **index** and the
**conventions**. What the system does today lives in `docs/system/`; the fixed principles, in
`docs/architecture.md`.

## Index
| NNN | Title | Size | Status | Date |
|---|---|---|---|---|
| 001 | ["Under construction" page](001-under-construction/spec.md) | normal | done | 2026-12-21 |
| 002 | [Landing with apps you can try](002-landing/spec.md) | large | done | 2026-12-22 |
| 003 | [The landing gets its life back](003-landing-fidelity/spec.md) | normal | done | 2026-12-22 |
| 004 | [A fuller LIT demo, the demo tabs and "at your own pace"](004-lit-demo/spec.md) | normal | done | 2026-12-22 |
| 005 | [A fuller Forum demo](005-forum-demo/spec.md) | normal | approved | 2026-12-22 |
| 006 | [The Creators demo shows the whole idea](006-creators-demo/spec.md) | normal | approved | 2026-12-22 |
| 007 | [The LIT minigames in the demo](007-lit-minigames/spec.md) | normal | draft | 2026-12-22 |
| 008 | [The roadmap by product](008-roadmap-by-product/spec.md) | normal | draft | 2026-12-22 |
| 009 | [The landing stops being made of boxes](009-landing-flow/spec.md) | normal | done | 2026-12-23 |
| 010 | [A stronger opening, softer reactions and the sides of the page](010-landing-opening/spec.md) | normal | done | 2026-12-23 |
| 011 | [Reactions with a brush, finer drawings, and a rain that waits](011-landing-refinement/spec.md) | normal | done | 2026-12-24 |
| 013 | [A security policy for each page](013-policy-per-page/spec.md) | normal | done | 2026-12-24 |
| 014 | [One line on top of a demo](014-demo-bar/spec.md) | normal | done | 2026-12-25 |
| 015 | [LIT as a real app on a phone, a livelier one on a computer, and notes](015-lit-layout/spec.md) | normal | done | 2026-12-28 |
| 016 | [A short landing in Thai](016-thai-landing/spec.md) | normal | done | 2026-12-29 |
| 017 | ["Roadmap" and a language selector in the header](017-header/spec.md) | normal | done | 2026-12-31 |
| 018 | [A CI in parts, and two tests that do not depend on the speed](018-faster-ci/spec.md) | normal | done | 2027-01-01 |

Status: **draft** (being written) → **approved** (you approved it, it can be planned) → **in progress**
(plan and code) → **done** (merged, `docs/system/` updated). Or **abandoned** (say why in the spec).

## The order until the landing is shown to people
Owner, 2026-12-28: the landing is announced only with **all** of this ready, the games included. Only the page of each app (`okin.club/<product>`, P-048) can wait. How the work is
split into specs is the AI's choice. One pull request each, in this order; each one goes live when it is ready.

| | What | Spec | Before the code |
|---|---|---|---|
| 1 | New colors of the apps, Space Grotesk on the whole site, and the new limit of the HTML (P-099) | mini (P-102, AC-24 of 015): done, #42 (2026-12-29) | nothing |
| 2 | LIT, whole: the new look, notes, search, bell, free days, "See it on a phone" | 015: done, #43 (2026-12-30) | nothing |
| 3 | Forum, with the pieces of LIT | 005, approved | its new layout, with pictures (P-101) |
| 4 | The LIT minigames | 007, draft | approval, with the look of the games |
| 5 | Creators, with the same pieces | 006, approved | the seven questions of its plan, and its layout |
| 6 | Skills and Tracker with the same pieces, tabs and shapes (P-060, P-100) | new | a short spec |
| 7 | The closed picture of every app moves by itself (P-097) | new, except the Forum (005) | a short spec |
| 8 | The roadmap by product | 008, draft | approval, with its look |
| 9 | Last check: privacy notice, Discord rules, the shared picture, text at 200%, security contact, a real iPhone, speed (P-051, P-052, P-078, P-080, P-035, P-036, P-057) | mini, or as each one asks | nothing |

The anonymous vote (P-071, spec 012) comes in before number 9 **if it fits**; it does not hold the announcement (owner, 2026-12-28). Before it: the owner picks the service of the form, and the privacy notice (P-051).
The day with the Oki and the island in 3D (P-072) stay for after the announcement (owner, 2026-12-28).

## The size of the change decides the process
| Size | Examples | Requires |
|---|---|---|
| **mini** | text, color, typo, visual tweak without logic | Branch + PR with the line `Spec: mini`. Existing tests passing. No folder in `specs/`. |
| **normal** | feature or fix with logic | Short spec (required sections) + plan + TDD + quality reviewer |
| **large** | login, money, personal data, database/migration, deploy/infra, AI in the app, new integration | Full spec + the areas' modules (`specs/_modules/`) + the areas' reviewers + an ADR if it is a structural decision |

Fixed rule: **login, money, personal data, database and deploy are never "mini"**. In doubt, go up one
size.

## Conventions (they override the superpowers defaults)
```
specs/
  README.md              this index
  _template/spec.md      spec template (required sections)
  _template/plan.md      plan template (TDD tasks)
  _modules/<area>.md     extra sections per area touched
  NNN-<slug>/spec.md     output of brainstorming (you approve it)
  NNN-<slug>/plan.md     output of writing-plans
```
- **NNN** = next free number, 3 digits (001, 002...). **slug** in kebab-case, short (`email-login`).
- Spec and plan live in the **same folder**. Do not use `docs/superpowers/specs/` or
  `docs/superpowers/plans/`.
- Playwright plans live in `tests/e2e/plans/`, **never** here.
- Branch: `feat/NNN-slug` or `fix/NNN-slug`. The PR body cites `Spec: specs/NNN-slug`
  (the CI `spec-ref` check confirms the spec exists on the branch).
- An approved spec is not rewritten in silence: a scope change becomes a section "Changes after
  approval" in the spec itself (with a date), or a new spec.

## Step by step
1. Create the branch from an up-to-date `main` (or a worktree in `.worktrees/`).
2. Brainstorming with the AI → `specs/NNN-slug/spec.md` from `_template/spec.md`.
   Read `docs/architecture.md` and `docs/system/` first.
3. You review and approve it (status "approved" in the index).
4. Plan → `specs/NNN-slug/plan.md` from `_template/plan.md`: small tasks, each one with the test first.
5. TDD task by task, one commit per task.
6. Reviewers (quality always; the areas marked in the spec).
7. Update `docs/system/<area>.md` and this index (status "done") **in the same PR**.
8. PR with the template filled in → green CI → you run `gh pr merge --merge`.
