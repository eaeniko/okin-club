# Spec 014: One line on top of a demo

- **Size:** normal (a control changes place in the five demos; no data, no login, no new package)
- **Status:** draft
- **Date:** 2026-12-25
- **System areas affected:** products, effects
- **Branch:** `feat/014-demo-bar`

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
On a phone the bar of a demo takes 133 px of 780: the name, the notice, the three effect modes and Close, in three lines. The owner
found it confusing (2026-12-25): on the site the effects are one small button, in a demo they are something else. The bar becomes one line, like
the header of the site, with the name of the app, and the app gets the room.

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
- **AC-4 (e2e):** The effects control, with its three modes in view, is the last thing in each demo, after a thin line. It is part of the
  content: it floats over nothing and covers nothing.
- **AC-5 (e2e):** A mode chosen there changes the demo at once and is the one the button of the page shows after Close. A mode chosen on
  the page is the one the demo opens in.
- **AC-6 (component):** While the demo downloads, or when the download fails, there is no effects control: it comes with the demo, so it never jumps
  from the top to the end.
- **AC-7 (e2e):** With the keyboard: the focus starts on Close, Tab goes through the demo and ends on the effects control, and no control with the
  focus is hidden under the bar.
- **AC-8 (e2e):** axe finds no violation in the five demos, on a phone and on a computer; every target is at least 44 px high.
- **AC-9 (e2e):** On the landing and on `/roadmap` the effects button stays as it is, in the same corner.

**What must not break:** the fall of the demo and its dust; the page behind does not scroll; the focus goes back to what opened the demo; the
examples the Tracker types stop at the first click; Paused stops everything; the security policy of each page (spec 013).

**Replaces:** spec 003, AC-6 ("inside a demo the control stays in the demo's top bar").

## Data and privacy
No personal data. Nothing is stored.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (a control that exists changes place; no route, input, package or outside address).

## Errors and edge cases
- The download fails: the bar and "Try again" are there, the effects control is not (AC-6).
- A demo shorter than the screen: the control comes right after the content, not at the bottom edge.
- A tab of LIT, longer or shorter: the control follows the end of what is showing.
- Long text at 320 px in Portuguese ("Demonstração: nada é salvo"): two lines, never cut (AC-2).

## Decisions
- **One line, with the name of the app (owner).** He asked for the same header, with the name of the app, or for the buttons to go inside.
- **The effects go to the end of the content, not to the corner (AI).** The corner was the first proposal, and the owner had said yes to it. A
  picture of it showed the button over the checkbox of a task, at 390 and at 1280 px: the same fault written in `DESIGN.md` on 2026-12-21. *Cost:* about
  two screens of scroll on a phone to change the mode in the middle of a demo. It is small because the demo opens in the mode of the site, and the first
  visit follows the setting of the system.
- **Not chosen: a small button in the bar, beside Close (AI).** Always at hand, but it keeps two buttons on top, which is what confused.
- **Not chosen: the whole header of the site (AI).** "Roadmap" and the language would be two more ways out of the demo by accident.
- **The notice goes under the name (AI),** in the 12 px of a caption: always in view, with no line of its own.
- **`DESIGN.md` changes with it:** "Effects control" ("in a demo it is at the end of the content"), and one learned correction: a button that
  floats never goes over the controls of an app.

## Open questions
None.

## Module: Front end and UX
- **Main device and network:** a phone on mobile data. Nothing new is downloaded.
- **Loading target:** the same as today; the weight test keeps its numbers.
- **States:** loading = the bar and the loading text; error = the bar and "Try again"; success = the demo with the effects control at the end.
- **Components reused:** `EffectsControl`, `Oki`. No new component.
- **Accessibility:** WCAG 2.2 AA. The heading, the description of the dialog and the names of the controls stay as they are. A person who needs less motion has
  the setting of the system, the button of the page, and the control at the end of the demo.
- **Performance:** no new client component.
- **Indexing and language:** the demos have no address of their own for search. English and pt-BR, with the texts that exist.
