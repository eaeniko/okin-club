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
