# Spec 014: One line on top of a demo

- **Size:** normal (a control changes place in the five demos; no data, no login, no new package)
- **Status:** done, approved (owner, 2026-12-25, from the summary and the pictures in the chat)
- **Date:** 2026-12-25
- **System areas affected:** products, effects
- **Branch:** `feat/014-demo-bar`

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
On a phone the bar of a demo takes 133 px of 780: the name, the notice, the three effect modes and Close, in three lines. The owner
found it confusing (2026-12-25): on the site the effects are one small button, in a demo they are something else. The bar becomes one line, like
the header of the site, with the name of the app. The effects become the same small button of the site, in the first line of the content: it is
there when the demo opens and leaves with the scroll.

## Out of scope
- The effects button on the pages of the site, and the modes themselves.
- The screens inside each demo, the minigames (spec 007), a link to the roadmap or the other language inside a demo.
- The word "Close" and where the focus starts.

## Acceptance criteria (testable)
- **AC-1 (e2e):** In each of the five demos, in both languages, at 390 and 1280 px, the bar is at most 64 px high and has only the Oki, the name
  of the app with the notice under it, and Close at the right.
- **AC-2 (e2e):** At 320 px the notice may take two lines, and Close stays beside the name; the bar is at most 80 px high. At 195 px (a phone at
  200% zoom) the name and Close still stand side by side, with no sideways scroll.
- **AC-3 (e2e):** "Demo: nothing is saved" is in view the whole time, also after scrolling, and it is still the description a screen reader gives
  to the dialog.
- **AC-4 (e2e):** The effects button is the first line of the content, at the right, with the same look as on the site. The demo starts below it:
  it covers nothing. It leaves the screen when the person scrolls.
- **AC-5 (e2e, three browsers):** A click opens the three modes right under the button, whole on the screen at 195, 320, 390 and 1280 px. A mode
  chosen there changes the demo at once, and the button names it. After Close, the button of the page names it too. A mode chosen on the page is the one the
  demo opens in.
- **AC-6 (e2e, three browsers):** With the modes open, Esc closes them and leaves the demo open; the next Esc closes the demo. A click outside, or
  Tab out of them, closes them too.
- **AC-7 (component):** The button is there from the start, also while the demo downloads and when the download fails, so nothing moves down when
  the demo arrives.
- **AC-8 (e2e):** With the keyboard: the focus starts on Close, the next Tab goes to the effects button and then to the demo.
- **AC-9 (e2e):** axe finds no violation in the five demos, the modes open included; every target is at least 44 px high.
- **AC-10 (e2e):** On the landing and on `/roadmap` the effects button stays as it is, in the same corner. One repair, on both: at 195 px in Portuguese
  "Pausado" went past the edge of the panel.

**What must not break:** the fall of the demo and its dust; the page behind does not scroll; the focus goes back to what opened the demo; the
examples the Tracker types stop at the first click; Paused stops everything; the security policy of each page (spec 013).

**Replaces:** spec 003, AC-6 ("inside a demo the control stays in the demo's top bar").

## Data and privacy
No personal data. Nothing is stored.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (a control that exists changes place; no route, input, package or outside address).

## Errors and edge cases
- The download fails: the bar, the effects button and "Try again" are there (AC-7).
- A browser that cannot tie the modes to the button (no CSS anchor positioning): they open at the right, near the top. Still usable.
- The person scrolls with the modes open: they close when the button starts to go behind the bar, so they never cross it.
- Long text at 320 px in Portuguese ("Demonstração: nada é salvo"): two lines, never cut (AC-2).

## Decisions
- **One line, with the name of the app (owner).** The request was for the same header, with the name of the app, or for the buttons to go inside.
- **The effects are there only at the top of the content, and leave with the scroll (owner).** The owner was between this and the end of the demo and left
  the choice open; the AI chose this one: somebody the motion bothers finds the control at once. *Cost:* a line of 44 px before the app.
- **The closed button, not the three modes open (AI).** Same height, but it is the button people know from the site, and it calls less attention.
- **Not chosen: floating in the corner, as on the site (AI).** The first proposal. A picture of it showed the button over the checkbox of a task, at 390 and
  at 1280 px: the same fault written in `DESIGN.md` on 2026-12-21.
- **Not chosen: at the end of the demo (AI).** About two screens of scroll on a phone.
- **Not chosen: the whole header of the site (AI).** "Roadmap" and the language would be two more ways out of the demo by accident.
- **The notice goes under the name (AI),** in the 12 px of a caption: always in view, with no line of its own.
- **The modes are tied to the button by CSS (AI),** with `position-area`: checked on 2026-12-25 in Chromium 160, Firefox 162 and WebKit 27.2. No script of ours.
- **`DESIGN.md` changes with it:** "Effects control", and one learned correction: a button that floats never goes over the controls of an app.

## Open questions
None.

## Module: Front end and UX
- **Main device and network:** a phone on mobile data. Nothing new is downloaded.
- **Loading target:** the same as today; the weight test keeps its numbers.
- **States:** loading = the bar, the effects button and the loading text; error = the same with "Try again"; success = the demo below the button.
- **Components reused:** `EffectsControl`, `Oki`, and the button of the site, which moves from the route to `src/components/ui/` because a
  second place needs it.
- **Accessibility:** WCAG 2.2 AA. The heading, the description of the dialog and the names of the controls stay as they are.
- **Performance:** no new client component on the pages of the site.
- **Indexing and language:** the demos have no address of their own for search. English and pt-BR, with the texts that exist.
