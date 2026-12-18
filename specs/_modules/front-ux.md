# Module: Front end and UX

Goes deeper into **Acceptance criteria** and **Errors and edge cases** for screens. Base: A12 (performance), A13 (accessibility, languages, SEO), A05 (following the project's patterns). Targets: WCAG 2.2 level AA; LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1.

## When to apply
- A new page, screen, component or form, or one with different behavior.
- An image, font, UI library or third-party script (chat, analytics, pixel).
- A public page that has to show up on Google, or a new private page (dashboard, admin).
- UI text, dates, currencies, more than one language.
- A visual tweak without logic can be "mini" and skip this module.

## Sections to paste into the spec

### Before building the screen (answer first)
- **Main device and network** of the people who use it (e.g. a phone on weak 4G, a computer at work)?
- **Loading target:** web.dev's "good" thresholds through A12 (LCP, INP, CLS), not a made-up number.
- **Does it have to show up in search** (public page, SEO) or does it stay behind the login?
- **Where the design comes from:** the project's `DESIGN.md` (tokens and components), Figma or nothing yet?
- **Accessibility target:** WCAG 2.2 AA, keyboard and screen reader in the main flows.

### Screens and states
- Which screens change? For each one: what does the person see while **loading**, when **empty**, on **error** and on **success**?
- Which of the project's components already solve this (button, modal, form)? Does something new really need to exist?

### Accessibility
- Can everything be done with the keyboard alone? Where does the focus go when a modal opens and closes?
- Does each field have a visible label? How does the error show up and get announced (not only by color)?
- Do informative images have alt text? Do icon-only buttons have a name?

### Performance
- What is the page's main element (the one that defines the LCP)? Does it have reserved space?
- What has to run in the browser (`"use client"`) and what stays on the server?
- Does a big library go into the browser? Can it load only when used?

### Indexing and language
- Is the page public (title, description, Open Graph, sitemap) or private (`noindex`)?
- Dates, numbers and currencies with `Intl` in the user's locale? Which languages (English first, pt-BR through i18n)?

### Filled-in example ("Pick a time" screen in "Easy Booking")
> **States:** loading = the time grid as a skeleton of the same size; empty = "No free time on this date" and a "See next day" button; error = a simple message with the error code; success = time booked and focus on the "Confirm" button.
> **Accessibility:** each time is a `button` with the text "14:30, free"; Tab and the arrow keys navigate; a taken time says "taken" in text, not only in gray.
> **Performance:** the page is rendered on the server; only the grid is a client component; the heavy calendar comes in with `next/dynamic`.
> **Indexing:** private page (`noindex`). **Language:** English and pt-BR through i18n; times with `Intl.DateTimeFormat` in the user's locale.

## Done when
- [ ] Loading, empty, error and success states implemented and covered by a test (component or e2e).
- [ ] An axe test on the pages touched, with the tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, with no violations (A13, kit rule).
- [ ] `eslint-plugin-jsx-a11y` on and without errors (kit rule).
- [ ] Keyboard-only navigation tested; visible focus; the screen works at 360 px wide and at 200% zoom.
- [ ] Images with `next/image` and dimensions; fonts with `next/font`; a heavy new library checked in `next analyze`.
- [ ] Public pages with their own `metadata`; private pages and previews with `noindex` (which protects nothing: protection is authorization).
- [ ] Third-party scripts only after consent (B13).

## Reviewer
`front-ux-reviewer`. A screen that shows the user's HTML or Markdown: also `security-reviewer`. An AI answer on screen: `ai-reviewer`.
