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

## D-07: an achievement takes over the reaction of the action that earns it
- **Would have asked:** AC-11 says that the message names it. Does the effect on the screen change too?
- **Options:** (a) only the message for a screen reader; (b) the bigger reaction ("TA-DA!"), with the name of the achievement in place of
  the "+20 XP" or of the attribute.
- **Taken:** (b): otherwise somebody who sees the screen would only find out on the Achievements tab. The message still says first what the
  action did. It happens once per achievement; undoing takes it back, and earning it again shows it again.
- **To change:** `nameAchievements` in `lit-demo.tsx`, the one place where it is decided. Minutes, plus the tests' texts.
- **Where:** `src/features/demos/lit/lit-demo.tsx`

## D-08: the week goes from Monday to Sunday, and today is Sunday
- **Would have asked:** the demo never reads the clock. Which day is today in it?
- **Options:** (a) today in the middle, with days to come; (b) today is the seventh, the last one.
- **Taken:** (b): six days behind it match the streak of 6, and the rest of Wednesday is inside it, so the number and the drawing tell the
  same story. A rest today closes the seven days.
- **To change:** `PAST_DAYS` and `TODAY` in `hero-week.tsx`, with the streak of `lit-mode.ts`. Under an hour.
- **Where:** `src/features/demos/lit/hero-week.tsx`

## D-09: after a rest in Challenge, going to Relaxed keeps the seven days
- **Would have asked:** somebody uses the rest and then changes the mode. What does Hero show?
- **Options:** (a) the rest is given back; (b) today stays a rest and the streak stays at 7; the line of Relaxed takes the button's place.
- **Taken:** (b): changing the mode never takes away what was done (the rule of task 4 already said so).
- **To change:** `chooseMode` in `lit-mode.ts`. Minutes.
- **Where:** `src/features/demos/lit/lit-mode.ts`, `hero-tab.tsx`

## D-10: "What if today goes wrong?" has no reaction
- **Would have asked:** AC-15 asks for a reaction on every new action. Is showing the bad day an action?
- **Options:** (a) an effect and a message on every press; (b) only the button marked and the two texts appearing.
- **Taken:** (b), as with the group of attributes: it shows something and changes nothing in the game. A screen reader hears that the button
  is pressed, and the texts come right after it. It is off again when the person comes back to the tab.
- **To change:** call `onAct` in that button of `mode-tab.tsx`. Minutes.
- **Where:** `src/features/demos/lit/mode-tab.tsx`

## D-11: a double click on the Mode tab counts as one
- **Would have asked:** a second press unmarks Challenge. What about somebody who double-clicks everything?
- **Options:** (a) the two clicks mark and unmark, and nothing seems to happen; (b) the second click of a double click is ignored.
- **Taken:** (b). Two separate presses still mark and unmark.
- **To change:** the `onClickCapture` of `mode-tab.tsx`. Minutes.
- **Where:** `src/features/demos/lit/mode-tab.tsx`

## D-12: the words of the two modes are in two files, held equal by a test
- **Would have asked:** nothing for the owner to choose; a note for whoever edits the texts.
- **Taken:** the landing reads its dictionary and the demo reads `mode-texts.ts`, because the demo is downloaded apart and cannot import
  from a route. A test of the landing fails when the two say different things.
- **Where:** `src/features/demos/lit/mode-texts.ts`, `src/app/[lang]/_components/own-pace.test.tsx`

## D-13: the picture of LIT on the landing is the header of the demo
- **Would have asked:** nothing new: AC-15 says so. The attribute bars that were in that picture leave it.
- **Taken:** the same component, so the picture and the demo never say different things.
- **To change:** `lit-showcase.tsx`. Minutes.
- **Where:** `src/features/demos/lit/lit-showcase.tsx`

## D-14: the demo asked for while the page wakes up (P-065) is fixed in another way
- **Would have asked:** the row said "read the address once more". The cause is another: Next.js writes the old address back while it wakes the
  page up, and the demo's name is already gone by then. Follow the row, or fix the cause that was found?
- **Taken:** the address is heard from the first instant, and the demo is put back when Next.js erased it. A script that changed the address at 120
  different moments lost it in 18 before; a browser test repeats that moment, from `/` and from `/#lit`, and failed without the fix. The sweep of the
  120 moments was not finished after the fix.
- **To change:** `demo-address.ts`. If a later Next.js stops writing the address back, the code that puts it back can leave.
- **Where:** `src/features/demos/demo-address.ts`, `tests/e2e/demos.spec.ts`

## D-15: finishing every task counts the day too
- **Would have asked:** the review found that only the rest moved the streak: whoever finished everything got "All done!" and stayed at 6
  days. Leave it as the approved criteria say, or make a finished day count?
- **Options:** (a) as it was; (b) with every task finished today counts, the rest stays kept, and a line replaces the rest button.
- **Taken:** (b): the demo was teaching that the way to win was to give up. A task undone, or a new one, opens the day again. When the same
  task gives a level too, the screen shows the level and the message says both.
- **To change:** `readToday` in `lit-progress.ts`, one line, plus the tests that cite AC-10.
- **Where:** `src/features/demos/lit/lit-progress.ts`, `hero-tab.tsx`; "Changes after approval" in the spec

## D-16: words changed after the review
- **Would have asked:** three texts of `texts.md` confused a first reader. Change them?
- **Taken:** the buttons of Mode are verbs and say that the mark can be undone ("Switch next season", "Marked for next season: undo"); the used
  rest says the new streak on the button, because on a phone the header is off the screen; "7 days in a row" says how to earn it.
- **To change:** `mode-texts.ts`, `hero-texts.ts`, `achievements-texts.ts`. Minutes, plus the tests' texts.
- **Where:** those three files; `texts.md` has the new words

## D-17: the motion rule is not in `DESIGN.md` yet
- **Would have asked:** may this go under "Learned corrections"? "The object itself tells the result: a digit rolls, a button becomes its own
  answer. One thing moves per action, and it settles like something with weight (2026-12-22)."
- **Taken:** left as a proposal, because that section is for corrections the owner makes, and the plan says "proposed to the owner".
- **To change:** paste the sentence. A minute.
- **Where:** here and in `plan.md`

## Only the owner
- The push of the branch, the pull request and the merge.
- Reading the decisions above, D-15 first: it changes approved criteria. And the texts, in both languages.
- The motion rule (D-17) and the number of life (P-087).
- Closing two rows of `docs/pending.md` that are resolved and still there, marked. P-065: D-14. P-079: the button of the attribute no longer changes its text at a tap, it opens
  the group, so a second quick tap finds it in the same place (`attribute-picker.test.tsx`).

## Not verified
- Firefox and WebKit: this machine has only Chromium. The tests marked `@every-browser` run in CI.
- A real phone, a real iPhone above all, and a screen reader (P-036).
- The preview on Vercel.
- The playable pages of the owner: their links are private, so the screens follow the spec and `texts.md`, not those pages.
