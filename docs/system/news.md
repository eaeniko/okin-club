# News
Last updated: 2026-12-22 · Specs that changed this area: specs/002-landing, specs/009-landing-flow

- One file, `content/news.json`: a real date (`YYYY-MM-DD`) and a title in both languages. A wrong entry fails the build.
- The page shows the three newest, with the date written in the page's language. With no entry, the section disappears.
- Code: `src/features/news/`. Tests: next to it and in `tests/e2e/content.spec.ts`.
