# Spec 017: "Roadmap" and a language selector in the header

- **Size:** normal
- **Status:** approved (owner, 2026-12-31, in the chat)
- **Date:** 2026-12-31
- **System areas affected:** site
- **Branch:** `feat/017-header`
- **Pictures:** `pictures/phone.png`, `pictures/computer.png`, `pictures/narrow.png` (B was chosen, with one change: on a phone the closed button is only the globe, as at 320 px in
  `narrow.png`; A was discarded)

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
Somebody who reads Thai and lands on `/` or `/pt` cannot know that `/th` exists, and `/th` has no way to the roadmap. The header of every page gets the same two things, on a phone and on a
computer: "Roadmap", always in sight, and apart from it a language selector that opens (P-120). It comes before the post in the groups.

## Out of scope
- A menu button, or any other page in the header.
- A roadmap, a demo or news in Thai. Thai stays out of `LOCALES`: `/th` is one page, not a language of the site.
- Choosing the language for the person, or remembering it: it comes only from the address.
- The note about the demos for a screen reader (P-119, "Decisions") and the 404, which keeps its two links.

## Acceptance criteria (testable)
"Every page" is `/`, `/pt`, `/th`, `/roadmap` and `/pt/roadmap`.

- **AC-1 (e2e):** The header of every page has, in this order: the logo, "Roadmap" and the closed selector. There is no other link or button in sight.
- **AC-2 (e2e):** "Roadmap" leads to `/roadmap` from `/`, `/roadmap` and `/th`, and to `/pt/roadmap` from the Portuguese pages. On `/th` it carries `lang="en"` and `hreflang="en"`. On a roadmap it is marked
  as the current page.
- **AC-3 (e2e):** Open, the selector lists English, Português and ไทย, in this order, on every page. Each one is a link with its flag, its own name and its `lang`.
- **AC-4 (e2e):** From a landing they lead to `/`, `/pt` and `/th`. From a roadmap, English and Português lead to the roadmap in that language, and ไทย leads to `/th`, with "เฉพาะหน้าแรก" ("only the home
  page") under the name. That line is only on the roadmaps.
- **AC-5 (e2e):** The language of the page has `aria-current="page"`, a check mark and a background of its own; the other two have none of them.
- **AC-6 (e2e):** Closed, below 640 px (40rem) the button shows only a globe; from 640 px up, the globe, the name of the current language and an arrow. At every width a screen reader hears
  "Language: English", "Idioma: Português" or "ภาษา: ไทย", and whether it is open.
- **AC-7 (e2e, every browser, JavaScript off):** Click, Enter and Space open it. Tab goes from the button into the list. Esc closes it and the focus is on the button. A click outside, or on the button again,
  closes it. The links work.
- **AC-8 (e2e, every browser):** With JavaScript, it also closes when the focus leaves the button and the list, so it never covers what has the focus.
- **AC-9 (e2e):** At 195, 303, 304, 320, 390, 639, 640, 759, 760 and 1280 px, closed and open, on every page: no sideways scroll, nothing cut or past the side margins of the page, every control at least 44 by 44 px.
  - From 304 px (19rem) up: one line, with the height of today (61 px), and it stays at the top.
  - Below 304 px, which includes a phone of 390 px at 200% zoom: two lines, "Roadmap" and the selector in the second, and it scrolls away, as today.
- **AC-10 (e2e):** `/` and `/pt` still download no Thai font, `/th` the same two, and the limits stay: 15 KB of our JavaScript, 70 KB of HTML, a jump under 0.1.
- **AC-11 (e2e):** The `hreflang` of the document does not change: the three landings name one another, and the roadmaps name no Thai page.
- **AC-12 (e2e):** axe finds nothing on every page, with the selector closed and open.

## Data and privacy
- **Personal data involved:** none. No cookie and nothing stored: the choice is only an address.
- **Goes to third parties?** No.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger: links to our own fixed addresses, with no input, account, storage, provider or package. The page policy forbids inline scripts and `style` attributes, and this
needs neither: `popovertarget` is an HTML attribute, already used by the effects button, and the position comes from the CSS file. The build writes the new hashes and stops over 8,000
characters (today 3,679 on `/`, 3,193 on `/th`); the size with the selector is read in the first build.

## Errors and edge cases
- **No JavaScript:** everything but AC-8. Who leaves the list with Tab leaves it open; Esc closes it.
- **iPhone before iOS 18.3:** a tap outside does not close it ([web.dev](https://web.dev/blog/popover-baseline)); a tap on the button does.
- **A browser without `popover`** (Safari before 17): the button would do nothing. It is hidden, and the three links show in a line under the header (`@supports not selector(:popover-open)`).
- **No Thai font on the device:** ไทย may show as empty boxes on `/`, `/pt` and the roadmaps; the flag beside it still says which one it is.
- **An open demo** covers the header, as today. Opening the effects panel closes the selector, and the other way around: the browser shows one at a time.

## Decisions
- **"Roadmap" in sight, the selector apart, the same on phone and computer, no menu button; "Roadmap" on `/th` too, in English (owner, 2026-12-31, P-120).** Sources in that row.
- **Every page lists Thai, the roadmaps included (owner, 2026-12-31).** A Thai reader who lands on `/` or `/pt` has no way to know the Thai page exists. It replaces what spec 016 left out of scope; its
  reason, room for one language on a phone, ends with a list that opens.
- **From a roadmap, ไทย leads to `/th` and says "only the home page" (AI).** There is no Thai roadmap, and `/th` is the only page that person can read. The line is in Thai because only who reads Thai
  needs it, and it comes before the click, so nobody feels lost after it. The way back is "Roadmap", in the header of `/th`. Discarded: hiding ไทย there (against the decision above, and the list would
  change from page to page) and `/th/roadmap` (a page with nothing in it). USWDS asks for a similar page and no dead end
  ([source](https://designsystem.digital.gov/patterns/select-a-language/three-or-more-languages/)).
- **`hreflang` stays as it is (AI).** In the `<head>` it says "the same page in another language"; a link in the header does not say that. `/th` is not the roadmap in Thai, so AC-5 of spec 016 still holds.
- **The browser's `popover`, not `<details>` (AI).** Tried in this round with JavaScript off, in Chromium 160, Firefox 162 and WebKit 27.2:

  | | `popover` with `popovertarget` | `<details>` / `<summary>` |
  |---|---|---|
  | Enter, Space, Tab into the list | yes | opens with the keyboard too ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details)) |
  | Esc | closes, focus back on the button | stays open |
  | Click outside | closes | stays open |
  | Focus leaves with Tab | stays open: AC-8 | not tried; the standard has no rule that closes it |
  | Screen reader | the button says open or closed ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using)) | a group with a summary |
  | Support | Chrome 114, Firefox 125, Safari 17; on iPhone complete from 18.3 ([web.dev](https://web.dev/blog/popover-baseline)) | since January 2020 (MDN) |

  `<details>` is older, but it would need our script for Esc and the click outside. The effects button already works this way.
- **A list of links, not the `menu` role (AI).** That role promises arrow keys and more; the W3C uses a button and plain links for site navigation
  ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)). The selector has a `<nav>` of its own, "Language", apart from the "Site" one.
- **The place comes from plain CSS (AI).** CSS anchors are new (`position-area`: January 2026, [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-area)). At 320, 390, 1280 and 1600 px a
  fixed place gave the same pixels. An anchor may be added for the two-line header.
- **Closed: only the globe on a phone; globe, name and arrow from 640 px up (owner, 2026-12-31).** The globe says "languages" to who reads neither English nor Portuguese, and the page is already in the language the
  name would say. One rule in place of the two steps of the drawings (384 and 360 px), and more room beside "Roadmap". A flag in its place says the language of now, not that there are others, and would stand
  alone on a phone, which the project forbids. The flags stay in the list, beside each name, as decided in spec 010.
- **If the header ever gets more items, the button goes back to the globe alone at every width (owner, 2026-12-31).** Nothing to build now.
- **The name in the code is `language-selector` (owner, 2026-12-31):** "seletor de idioma", in the glossary.
- **The Thai letters come from the device outside `/th` (AI).** The CSS of `/` and `/pt` has no Thai font to ask for, so the word costs no download; it looks a little lighter than the other two. Prompt or
  Anuphan there would break the test of AC-6 in spec 016.
- **P-119 stays apart (AI).** It changes `opening.tsx` and `app-section.tsx`, which this spec does not touch, and it has a test of its own. It comes right after, in a small pull request.
- **Two new texts, written by AI and read by no Thai speaker yet:** "Language" / "Idioma" / "ภาษา", and "เฉพาะหน้าแรก".

## What changes with it
**Tests**
- `language-links.test.tsx`: becomes the test of the selector (three languages, the current one, the addresses from each page).
- `content.spec.ts`: "links to the other language" and the roadmap test open the selector first.
- `page-corners.spec.ts`: spec 010, AC-1 (the line before the language; the flag at 360, 375 and 390 px) is replaced by AC-3, AC-6 and AC-9.
- `accessibility.spec.ts`: the Tab order of the five pages, and axe with the selector open.
- `opening.spec.ts`: "the first Tab after the header" starts from the selector, not from the "Português" link.
- `thai.spec.ts`: AC-4 of spec 016 becomes the logo, "Roadmap" and the three languages.
- Stay as they are and prove AC-10 and AC-11: `weight.spec.ts`, `search.spec.ts`, and AC-6 in `thai.spec.ts`.

**Docs**
- `DESIGN.md`: the header under "Layout", the sentence about the header of `/th`, and the selector under "Components".
- `docs/system/site.md`: "The Thai page" says that the other headers have no link to `/th`.
- `specs/016-thai-landing/spec.md`: a section "Changes after approval" for AC-4 and for the third item of "Out of scope". Specs 003 (AC-5) and 010 (AC-1) get one line that points here.
- `docs/pending.md` (P-120 leaves) and `specs/README.md`.

## Open questions
None.

## Module: Front end and UX
- **Device and network:** a phone on 4G, often inside the browser of another app.
- **States:** closed and open. Nothing loads, so there is no loading, empty or error state.
- **Reused:** the browser's popover, as in `effects-button.tsx`; `flag.tsx`, with one more flag; `header-frame.tsx`.
- **Accessibility:** WCAG 2.2 AA; AC-5 to AC-9 and AC-12. Not covered by a test: a real screen reader and a real iPhone (P-036).
- **Performance:** the title of the opening is still the LCP. Drawn on the server; only AC-8 needs a few lines in the browser.
- **Indexing:** nothing new (AC-11).
