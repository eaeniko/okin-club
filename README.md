# <Project name>

<What it is, who it is for and the problem it solves, in 1 or 2 sentences.> Status: <idea | in development | beta | production>.

## Requirements
Node 26 (`.node-version`) and pnpm 11 (`packageManager` in `package.json`). Or open it in GitHub Codespaces: `.devcontainer/` already prepares everything.

## Run
```bash
sh scripts/setup-environment.sh   # first time outside Codespaces: git hooks + dependencies
pnpm exec next telemetry disable  # once per machine outside Codespaces: no Next.js usage data to Vercel
cp .env.example .env.local        # fill it in with DEVELOPMENT values
pnpm dev
```

## Variables
List and explanation in [`.env.example`](.env.example). Production secrets live in the platform's vault, never in a file.

## Tests
`pnpm lint` · `pnpm format:check` · `pnpm lint:dead` · `pnpm lint:dup` · `pnpm typecheck` · `pnpm test` ·
`pnpm build && pnpm test:e2e` (in a real browser; the first time, `pnpm exec playwright install --with-deps chromium-headless-shell firefox webkit`) ·
`node scripts/check-constitution.mjs` (what each one checks: `AGENTS.md`, "Commands"). CI runs everything again on each PR.

## Deploy
<Where it runs and how it goes up. E.g. Vercel through the Git integration (PR = preview, merge into main = production).> Rollback: [`docs/runbooks/deploy-and-rollback.md`](docs/runbooks/deploy-and-rollback.md).

## Documentation
[Product](docs/product.md) · [Design](DESIGN.md) · [Architecture](docs/architecture.md) · [The system today](docs/system/) · [Threats](docs/system/threats.md) · [Pending](docs/pending.md) · [Decisions (ADR)](docs/adr/) · [Specs](specs/) · [Privacy](docs/privacy.md) · [Runbooks](docs/runbooks/) · [Security](SECURITY.md) · [Journal](docs/journal/) · [Help for users](docs/user/)

## License
The code and the documentation in this repository are under the [MIT license](LICENSE): use, change
and share them, commercially too, keeping the copyright notice.

The license does **not** cover the Okin name and logo, nor the site's own content (product texts,
illustrations, images and screenshots): all rights reserved. A fork uses its own name and logo and
does not present itself as Okin. Decision and reasons:
[ADR 0001](docs/adr/0001-visibility-and-license.md).

## Learning mode
The mode says how the AI works with you. Any project can use either one, and you can switch whenever you want.

| Mode | What for | What the AI does |
|---|---|---|
| `product` (default) | Shipping, with the AI writing | Writes the code, explains what is new in the diff and you review it |
| `study` | Learning by doing | Explains, gives hints step by step and leaves `TODO(human)` gaps (a spot marked for you to write); it does not hand over the whole solution |

**Switch to `study` for good:**
1. In `AGENTS.md`, change the line `Learning mode: product` to `Learning mode: study`.
2. In `.claude/settings.json`, set `"outputStyle": "Learning"`, with a capital L (the name is case-sensitive; spelled wrong, Claude goes back to the default style, to be checked on day 1). Output style = the way Claude answers; `Learning` is the one that leaves the gaps.
3. If `.claude/settings.local.json` has `outputStyle`, delete that key: it wins over the project's.

**Back to `product`:** undo both. The line goes back to `product` and `"outputStyle"` leaves `.claude/settings.json` (your global `settings.json` one takes over; in the kit, `Explanatory`). If `.claude/settings.local.json` has `outputStyle`, delete that key: it wins over the project's and the global one.

**Only in this session:** ask in the chat ("modo estudo agora" or "modo produto agora"). It lasts until the end of the session and changes no file.

**Only the style, until you switch back:** `/output-style learning`. The command saves the choice in `.claude/settings.local.json` (only on your machine, outside Git), and it holds in the next sessions, over the project's style. To switch back, delete `outputStyle` from that file. Don't use `/output-style explanatory` for this: it saves `Explanatory` in the same place, and that value wins even over a project in `study`.

What you learn goes into the notebook [`docs/learning.md`](docs/learning.md), which the `tutor` skill reads before explaining.

## First steps
Delete this section when you are done.

1. Decide public × private and the license: fill in [`docs/adr/0001-visibility-and-license.md`](docs/adr/0001-visibility-and-license.md). Done: public, MIT (2026-12-18).
2. Create the stack with the official generator, at the current version (e.g. `pnpm create next-app@latest`), and check it against the knowledge base (A02). Generators usually refuse a folder with files: generate in a temporary folder outside the repo and bring the files here. Never copy the generator's `.git` folder: it would replace this project's history, remote and hooks. Do not overwrite `README.md`, `AGENTS.md`, `CLAUDE.md`, `.gitignore` and `pnpm-workspace.yaml`: merge the content (for `AGENTS.md`, see its "Structure" section; for `pnpm-workspace.yaml`, keep this one, with its supply-chain settings, and add only the generator's build-script entries after checking each package). Done: `create-next-app` 16.5.1 with `--empty`, versions in trail item F1.3; the generator's build-script entries were not needed (2026-12-20).
3. In `package.json`: `"packageManager": "pnpm@<exact version>"`, `"engines": { "node": ">=26 <27" }` and the scripts `lint`, `typecheck`, `test`, `lint:dead` (`knip`) and `lint:dup` (`jscpd src --threshold 3 --reporters console`), plus `build`, if the stack has one. Without them CI and pre-push fail on purpose. Turn on in `eslint.config.*` the convention rules of A05 (names, magic numbers, size, complexity, module boundaries). Done: `packageManager`, `engines`, `lint` and `build` (2026-12-20); `typecheck`, `lint:dead`, `lint:dup`, `format`/`format:check` and the A05 rules (trail item F1.5, 2026-12-20); `test` with Vitest (trail item F1.6, 2026-12-20).
4. Run `pnpm install` and commit `pnpm-lock.yaml`. Done (2026-12-20).
5. Fill in `docs/architecture.md`, the top of `AGENTS.md` and this README.
6. First change: branch + spec in `specs/001-<slug>/` + PR.
