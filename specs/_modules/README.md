# Spec modules per area

Every spec of a **normal** or **large** change starts from the template `specs/_template/spec.md`, with the required sections: Objective, Out of scope, Acceptance criteria (testable), Data and privacy, Security (who can do what; abuse), Errors and edge cases, Decisions.

The modules in this folder **go deeper** into those sections for each area the change touches. They don't replace or repeat anything: they only add that area's questions.

## How to use them
1. In brainstorming, mark the areas the change touches (table below). In doubt, include it: answering "not applicable" is cheaper than finding the hole later.
2. Copy the module's sections into the spec, under the heading `## Module: <area>`.
3. Answer the guiding questions in short sentences. What does not apply is written as "not applicable: <reason>". Don't delete a question in silence.
4. Every answer that becomes a rule has to become an **acceptance criterion with a test**. A rule that does not become a task with a test, the agent forgets (B01).
5. Before the PR, call the reviewer of each marked area, passing the spec and the diff, and always the `quality-reviewer`.

| Area | When to apply (summary) | Module | Reviewer |
|---|---|---|---|
| Security | login, session, permissions, secrets, input from outside (form, URL, upload, webhook), new dependency, CI or agent config | `security.md` | `security-reviewer` |
| Privacy (LGPD) | new personal data, a provider that receives data, cookies/analytics, deletion or export, an audience that may include minors | `privacy.md` | `privacy-reviewer` |
| Front end and UX | new screen, component or form, third-party image/font/script, new public (SEO) or private page | `front-ux.md` | `front-ux-reviewer` |
| Back end and API | route, Server Action, webhook, job/cron, something that may only happen N times, an API used by mobile or third parties | `back-api.md` | `back-api-reviewer` |
| Data | table, column, migration, RLS/grant, Firebase rule, bucket, heavy listing | `data.md` | `data-reviewer` |
| Infra and deploy | workflow, deploy, platform, new variable or secret, domain, logs/alerts, scheduled cron | `infra.md` | `infra-reviewer` |
| Mobile | app screen, login in the app, deep link, permission, OTA, store submission | `mobile.md` | `mobile-reviewer` |
| AI inside the app | a model call, tools for the model, RAG, the model's answer on screen | `ai.md` | `ai-reviewer` |
| Quality | every normal or large change | the template's required sections | `quality-reviewer` |

## Reminders
- **Size** (the global `CLAUDE.md`): mini = text, color, typo, visual tweak without logic (no spec, no module); normal = logic (short spec + quality reviewer); large = login, money, personal data, database/migration, deploy/infra, AI in the app, new integration (full spec + modules + the areas' reviewers). Login, money, personal data, database and deploy are **never** mini.
- **Examples**: all modules use the same fictional app, "Easy Booking" (appointments for salons), to show a short, filled-in answer.
- **Advice, not a lock**: modules and reviewers teach and catch what automation does not see. The real locks are the hooks, the permissions, the sandbox, lefthook and CI.
- References like B03 or A09 point to the topics of the knowledge base (`knowledge-base` skill).
