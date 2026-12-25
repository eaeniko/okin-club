# Decisions of spec 004, part 2 (tasks 5 to 9)

Taken in automatic mode, which the owner authorized on 2026-12-25: each one is what would have been asked, with the recommended
option already taken. The owner reviews them when possible; every one can still change.

## D-01: the numbers of the header have their names on the screen
- **Would have asked:** the header has energy, streak, rests and mode. Icon and number only, with the name just for a screen reader, or the
  name written too?
- **Options:** (a) icon and number; (b) a short name above each number, for everybody.
- **Taken:** (b). A flame and a moon do not explain themselves in a demo that someone opens for a minute, and one text for everybody
  is simpler than two. `texts.md` had sentences for a screen reader only ("Streak of 6 days"); they became name and number.
- **To change:** hide the `dt` of `Stat` (class `sr-only`). Minutes.
- **Where:** `src/features/demos/lit/lit-header.tsx`, `lit-texts.ts`

## D-02: the attributes leave the header and live on the Hero tab
- **Would have asked:** today the four attributes are on top of everything. Do they stay in the header, on every tab, or go to Hero?
- **Options:** (a) both places; (b) Hero only.
- **Taken:** (b), as AC-5 and AC-9 list them. On a phone the header with both took more than half of the screen, and the tasks were
  below it. A finished task still names its attribute on the chip and in its message.
- **To change:** draw the `dl` of `hero-tab.tsx` in `lit-header.tsx` too. Under an hour, with the browser tests.
- **Where:** `src/features/demos/lit/hero-tab.tsx`

## D-03: the task being written survives a change of tab
- **Would have asked:** AC-4 says that a tab change keeps what the person did. Does a task not yet added count?
- **Options:** (a) only what was added; (b) the text in the field too, with the attribute chosen for it.
- **Taken:** (b): losing half a sentence for looking at another tab is the kind of thing people do not forgive.
- **To change:** move the draft back into `task-form.tsx`. Minutes.
- **Where:** `src/features/demos/lit/lit-demo.tsx`, `task-form.tsx`

## D-04: on a computer, Today has two columns
- **Would have asked:** the quest and the assistant came in. Below the list, or beside it?
- **Options:** (a) one column on every screen; (b) the form and the list on the left, the quest and the assistant on the right.
- **Taken:** (b) from 1024 px up; a phone has one column, with the tasks first. The list stays the main thing, and little needs scrolling
  on a computer.
- **To change:** the `lg:grid-cols` class of `today-tab.tsx`. Minutes.
- **Where:** `src/features/demos/lit/today-tab.tsx`

## D-05: how the group of attributes closes
- **Would have asked:** the button that names the attribute opens a group with the four. What closes it, and how many can be open?
- **Options:** (a) it stays open until the button is clicked again; (b) choosing closes it, Esc too, and only one row is open at a time.
- **Taken:** (b), and the focus goes back to the button. Esc with the group open closes only the group, not the demo. The second click of a
  double click on an attribute is ignored: the list moves up when the group closes, and it would tick the task that took the place.
- **To change:** `attribute-picker.tsx` and `task-list.tsx`. Under an hour.
- **Where:** `src/features/demos/lit/attribute-picker.tsx`, `task-list.tsx`

## D-06: adding both tasks of the assistant shows "+2"
- **Would have asked:** adding gives no XP. What does the reaction show?
- **Options:** (a) nothing; (b) "+2", the number of tasks.
- **Taken:** (b), with the message naming what happened. The button then says that they are on the list, and cannot add them twice.
- **To change:** the `gain` of `addBoth`. Minutes.
- **Where:** `src/features/demos/lit/today-tab.tsx`
