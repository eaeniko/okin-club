# Plan 017: "Roadmap" and a language selector in the header

- **Spec:** `specs/017-header/spec.md` (approved on 2026-12-31)
- **Branch / worktree:** `feat/017-header`, in `.worktrees/017-header`
- **Goal:** every page has the logo, "Roadmap" and one selector with English, Português and ไทย.
- **How:** a small client component with the browser's `popover`, as `src/components/ui/effects-button.tsx` already does. `HeaderFrame` receives "Roadmap" and the selector as two slots.

## Rules for every task
- The test first, seen failing for the right reason; then the least code that passes.
- No new package, no inline `style`, no inline script (the page policy forbids them). No `any`, no `eslint-disable`.
- Files up to 300 lines, functions in `.tsx` up to 100. No barrel, no `utils.ts`. Comments only for the why.
- **`git add` and `git commit` do not work here** (`.git/worktrees` is read-only in the sandbox). Leave the changes in the folder; the owner commits. Each task touches files of its own, so each one is a commit.
- One browser suite at a time, `--workers=3`.

## What people may hit and the spec only implies
1. An open list and a turn of the phone, or a window that gets narrower: it stays inside the page (task 2, AC-9).
2. A click on the language of the page itself: the page loads again, the list closes, nothing breaks (task 2, AC-5).
3. The header stays on the screen: the list opens in place after a long scroll (task 2, AC-9).
4. The list and the effects panel: opening one closes the other (task 2).
5. With a demo open, Tab never reaches the selector behind it (existing tests of the demos).

## Tasks

### Task 1: the selector and the header (AC-1 to AC-8)
- **Files:** create `src/app/[lang]/_components/language-selector.tsx` and its test (from `language-links.tsx` and its test, which leave); change `flag.tsx`, `header-frame.tsx`, `site-header.tsx`,
  `src/app/th/_components/thai-header.tsx`, `src/lib/locales.ts` and its test if there is one, the `header` texts of the two dictionaries, `src/app/th/texts.json`, `thai-texts.ts`; the CSS file of the
  header only for what Tailwind cannot say (`@supports not selector(:popover-open)`)
- **Interfaces:**
  - `locales.ts`: `type SiteLanguage = Locale | "th"`; `languageChoices(page: SitePage): readonly { language: SiteLanguage; name: string; tag: string; path: string; isOnlyHome: boolean }[]`, in the order English,
    Português, ไทย. `isOnlyHome` is true only for ไทย away from home. `LOCALES` and `languageAlternates` do not change.
  - `Flag`: `locale: SiteLanguage`, with the flag of Thailand (five stripes 1:1:2:1:1, red, white, blue, white, red).
  - `LanguageSelector({ current: SiteLanguage; page: SitePage; label: string })`; the `label` is "Language", "Idioma" or "ภาษา".
  - `HeaderFrame({ homePath, navigationLabel, roadmap: ReactNode, languages: ReactNode })`: "Roadmap" in the `<nav>` of today, the selector in a `<nav>` of its own, named by `label`.
- [ ] Test `languageChoices("home")`: `[["English","/"],["Português","/pt"],["ไทย","/th"]]`, none with `isOnlyHome`; `languageChoices("roadmap")`: `/roadmap`, `/pt/roadmap`, `/th`, only ไทย with `isOnlyHome`
- [ ] Test the selector (jsdom): the three links with `href`, `lang` and `hreflang`; only the current one has `aria-current="page"`; "เฉพาะหน้าแรก", with `lang="th"`, only for `page="roadmap"`; the button is
  named "Language: English" and has `popovertarget`; the focus going to an element outside closes it (AC-8), and going to a link of the list does not
- [ ] Test that the list of `hreflang` in the metadata is the same as before (the existing tests stay green, unchanged)
- [ ] Write the component. Closed: globe always, name and arrow from `40rem` up, name in `sr-only` below that (never `hidden`: a screen reader needs it). Every target 44 px. The list hangs from the
  right edge of the header, by plain CSS, with no anchor positioning. Look at `pictures/` for the drawing
- [ ] "Roadmap" on `/th`: to `/roadmap`, with `lang="en"` and `hreflang="en"`. On a roadmap: `aria-current="page"`, as today
- [ ] Without `popover`: the button is hidden and the three links show in a line under the header
- [ ] `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm lint:dead`, `pnpm lint:dup`, `node scripts/check-constitution.mjs`
- Commit: `feat(site): a language selector in the header, and the roadmap on the thai page`

### Task 2: the browser tests (AC-1 to AC-12)
- **Files:** `tests/e2e/language-selector.spec.ts` (new) and the six files listed in the spec under "What changes with it", "Tests"
- [ ] `pnpm build` first: it writes the policy hashes and stops over 8,000 characters. Write down the size on `/`, `/th` and `/roadmap`
- [ ] New file, on the five pages: AC-1 to AC-6 (closed name at 639 and 640 px); AC-7 with `javaScriptEnabled: false`, `@every-browser`; AC-8, `@every-browser`; AC-9 at its ten widths, closed and open, also after a
  scroll of 3,000 px and after the window gets narrower with the list open; opening the effects panel closes the list; AC-12 with axe, closed and open
- [ ] Update the six files. A test that is replaced keeps the number of the criterion it now proves. `weight.spec.ts`, `search.spec.ts` and AC-6 of `thai.spec.ts` stay **unchanged** and green (AC-10, AC-11)
- [ ] No fixed wait. A failing test is a bug: find the cause, never loosen the check
- [ ] `pnpm test:e2e --workers=3`, the whole suite, in the three browsers if they are installed
- [ ] Pictures of the five pages at 390 and 1280 px, closed and open, compared with `pictures/`
- Commit: `test(e2e): the language selector on every page`

### Task 3: the documents
- **Files:** the ones listed in the spec under "What changes with it", "Docs", plus `docs/architecture.md`
- [ ] Glossary: `| Seletor de idioma | `language-selector` | the button in the header that opens the list of languages | `app/[lang]/_components/` | `docs/system/site.md` |` (approved by the owner on 2026-12-31)
- [ ] P-120 leaves `docs/pending.md` ("Last number used" stays). The two Thai texts join P-113; a real iPhone and a screen reader join P-036
- [ ] `specs/README.md`: "done"
- [ ] `node scripts/check-constitution.mjs`
- Commit: `docs: spec 017 done, the header of every page`

## Final check (before opening the PR)
- [ ] The four checks, `pnpm build` and `pnpm test:e2e`, with the output
- [ ] Every criterion has a test (AC-1 to AC-12)
- [ ] Reviewers: `quality-reviewer` and `front-ux-reviewer`
- [ ] The owner looks at the preview on a computer and on a phone
