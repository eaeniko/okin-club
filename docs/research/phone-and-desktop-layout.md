# Research: the layout of an app on a phone and on a computer

Checked on 2026-12-28 · Read again by 2027-06-28 · Written in our own words.

Why: the owner found the Forum and LIT demos hard to use on a phone. Measured at 390 × 844 px: the first post of the Forum starts at 657 px
and the first task of LIT at 767 px. **Nothing here is decided:** the proposal waits for the owner (P-101).

## What was found
- **Top bar:** Apple asks for only the most important items, in the same place on every platform [1]. Duolingo and Habitica keep their numbers there.
- **Choices:** a row that slides sideways hides options, and people do not expect it [2]. For one choice from a list, Apple uses a button that opens it [3].
- **Creating:** Android gives the floating button to the most common action, "create" first [4]. Apple has no such button in the pages read. One study
  of 2019 (abstract only) found that it pleases but is not easier to use. Apple Reminders asks for the name first and keeps the rest behind
  "Edit Details" [5].
- **Sheets:** a visible Close, Back works, never one over another, short [6].
- **Navigation:** 3 to 5 sibling screens go in a bar at the bottom of a phone and in a rail at the side of a wide screen [7].
- **Decoration:** Duolingo took drawings out of the headers of its tabs because they took space and told nothing [8].
- **Accessibility:** targets of 24 px at least (WCAG 2.5.8), 44 on Apple; what is fixed on the screen never covers the focus (2.4.11).
- No source gives how much of the first screen should be content.

## Not verified
No app was opened: what is said of each one comes from help pages, press and reviews. The site of Material 3 did not load; Android's pages were used.
The keyboard over a sheet, and the safe areas of an iPhone, need a real phone.

## Sources
[1] <https://developer.apple.com/design/human-interface-guidelines/toolbars> · [2] <https://www.nngroup.com/articles/horizontal-scrolling/> (2014) ·
[3] <https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons> · [4] <https://developer.android.com/develop/ui/compose/components/fab> ·
[5] <https://support.apple.com/en-us/102484> · [6] <https://www.nngroup.com/articles/bottom-sheet/> ·
[7] <https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation> · [8] <https://blog.duolingo.com/core-tabs-redesign>
