# Spec 015: LIT as a real app on a phone, a livelier one on a computer, and notes

- **Size:** normal (the screens and rules of one demo, and the text font of the site; no data, no login, no new package)
- **Status:** draft
- **Date:** 2026-12-28
- **System areas affected:** products, effects, site (`docs/system/`), `DESIGN.md`, the glossary in `docs/architecture.md`
- **Branch:** `feat/015-lit-layout`, from `main` (not from the Forum branch: LIT can go live first)
- **Pictures:** `pictures/`, in this folder. They rule the look; this file rules the behavior.

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
On a phone the first task of LIT starts at 767 px of 844: the owner rejected the layout (2026-12-28). The tasks come first, the level and the XP go
to the header and open on a tap, and one button creates. As in the first LIT of the owner, it creates a task **or a note**, for an idea that is not a
task. The computer has the same pieces in more room, with the Oki as a character. This spec also makes the pieces the Forum will reuse.

## Out of scope
- The Forum (its own change to spec 005), the other three demos and their shapes (P-100 keeps them), the minigames (spec 007).
- Deleting a task or a note, search in the notes, pictures, voice, notes in folders, a real calendar.
- Any real notification, permission or alarm. Keeping anything after the demo closes.

## Acceptance criteria (testable)
**Header (the same on every width)**
- **AC-1 (e2e):** One line, at most 72 px high: Oki, "LIT" with "Demonstration" under it, and at the right the streak, the bell, the level and Close
  (an X named "Close"). At 390 and 1280 px the order is the same. Below 22rem the streak leaves (it is in the progress panel), and at 195 px the name,
  the level and Close still fit, with no sideways scroll.
- **AC-2 (component):** The level is a button: a hexagon whose outline fills with the XP. Its name says it all ("Level 4, 60 of 100 XP. Open your
  progress"). It changes at once when a task is done or undone.
- **AC-3 (e2e):** While the demo downloads, or if the download fails, the header has the name and Close; nothing moves when the rest arrives.

**Progress panel (a tap on the level)**
- **AC-4 (component):** It shows the level, the Oki, how many tasks are left to the next level ("2 more tasks and you reach 5"), a bar with one block
  per 20 XP, the streak, the energy and, in Challenge, the rest days kept. With one task left the sentence is in the singular.
- **AC-5 (component):** From it the person changes the mode (the content of today's Mode screen, inside the same panel, with Back) and the effects
  (the three modes). Mode is no longer a screen of the navigation.

**Navigation and Today**
- **AC-6 (e2e):** Four screens: Today, Notes, Hero, Achievements. Below 64rem they are a bar at the bottom, always in view; from 64rem, a menu at the
  left. It is one tab list: arrows in both directions, Home and End choose, and a change of screen loses nothing.
- **AC-7 (e2e):** At 390 × 844, in both languages, the first task starts at 200 px or less, and the four sample tasks are whole on the first screen.
- **AC-8 (component):** Tasks are in groups: "To do", "Tomorrow" (only if there is one) and "Done". Above them, "2 of 4 done" and a bar with one block
  per task of today; past 8 tasks it becomes one plain bar. A task done goes to "Done", and the focus stays on its box.
- **AC-9 (e2e):** The Create button floats over the bottom bar on a phone and stands beside the title from 64rem. The content ends with free room, so
  the last row can always scroll clear of it, and it never covers what has the keyboard focus.

**Create and edit (one panel)**
- **AC-10 (e2e, three browsers):** Create opens a panel (from the bottom on a phone, a window in the middle from 64rem) with a switch "Task | Note" and the
  focus in the field. On the Notes screen it opens on Note, on the others on Task. Changing the switch keeps what was typed.
- **AC-11 (component):** A task needs only a name: Enter or "Add" creates it. The attribute guessed from the words is shown before that, as today.
- **AC-12 (component):** "More options" opens in the same panel, never another one over it: attribute (four), when (today, tomorrow), repeat (never,
  every day, every week, every month), reminder (none or a time) and up to 5 subtasks. Closed again, it keeps what was chosen.
- **AC-13 (component):** A tap on a task opens the same panel to edit it, with "Save". This takes the place of the attribute button of each row; the
  achievement "I know myself" is still earned by a changed attribute.
- **AC-14 (unit):** A task of tomorrow counts for nothing today: not for "of 4 done", the streak or the end of the day. A repeat and a reminder show on
  the row, with an icon and a text for a screen reader.
- **AC-15 (unit):** Subtasks show under the task, each with a box, and give no XP. A task done shows them all done; undone, each one goes back to how
  it was. All of them done does not finish the task.
- **AC-16 (component):** The panel says "Nothing is saved: it is a demo" near its button.

**Notes**
- **AC-17 (component):** The Notes screen lists them, newest first, with three samples. "Keep" creates one: up to 280 characters, line breaks kept, shown
  exactly as typed, as text (`<b>hi</b>` appears literally). A tap opens it to edit.
- **AC-18 (component):** "Make it a task" opens the panel on Task with the note's words, cut at the last whole word within 60 characters. Only "Add"
  creates the task, and then the note goes to "Archived". Closing changes nothing.
- **AC-19 (component):** "Archive" moves a note to a closed group, "Archived", and "Bring back" returns it. With no note, the screen says what a note is
  for and offers Create. Notes give no XP.
- **AC-20 (component):** The planned assistant stands under the sample note it reads, with the rules of spec 004, AC-8: marked "Planned", one fixed
  example, no AI, "Add both" works once, and nothing enters the list without a press. It goes away with that note.

**Bell**
- **AC-21 (component):** It opens a panel with the tasks of today, not done, that have a reminder, by time; one sample task has one. With none, it says
  so. It says that the demo sends no notice. A dot on the bell, and its name, say how many there are. The clock is never read.

**Computer**
- **AC-22 (e2e):** From 80rem, a column at the right, the full height, with the Oki on a ground in LIT's color, the potion and the shield, the sentence
  that changes with the tasks (the one Hero has), the level, the numbers and the week. Between 64 and 80rem it is not there, and all of it is in the progress
  panel and in Hero. From 64rem, the newest note stands beside the weekly quest, with "Make it a task".
- **AC-23 (e2e):** The Oki of the column blinks and breathes as every Oki; when a task is done it answers with one short jump, only in Anime. Nothing
  else moves by itself, and Paused stops it all.

**Look**
- **AC-24 (e2e):** Geist takes the place of Fredoka in the texts of the whole site; Unbounded stays. Still two families, from our own address. No text
  is cut or goes past its place at 195, 320, 390 and 1280 px, on the landing, the roadmap and the five demos.
- **AC-25:** In LIT, the pill is only on the main action of each screen or panel. Every other control is a rectangle with round corners.
- **AC-26 (e2e):** The still picture of LIT on the landing shows the new Today, drawn from the state the demo starts with, with no field.

**What must not break**
- Spec 002: AC-9 (nothing stored, no request outside), AC-15 (each action has a reaction and a message), AC-20 (axe, here with each panel open too),
  AC-21 (keyboard, 320 px, 200% zoom, 44 px).
- Spec 004: AC-4, AC-7, AC-9 to AC-11, AC-13, AC-14 (no price, no date, no other person), AC-19 to AC-21.
- The weights: LIT up to 60 KB with the effects, 15 KB on arrival, 45 KB of HTML on the landing, a security policy up to 8,000 characters.
- The other four demos keep their header and their effects button (spec 014).

**Replaces, only for LIT:** spec 004, AC-3, AC-5, AC-6 and AC-12 (where Mode stands); spec 014, AC-1, AC-3 (the whole sentence stays in the panels and in
the description of the dialog) and AC-4 to AC-8.

## Data and privacy
None. Tasks and notes stay in memory until the demo closes, and are never sent. The fields have `spellcheck=false` and `autocomplete=off`, because some
browsers check the spelling online.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger. No route, variable, package or new origin; what is typed is shown as text and never leaves the page. AC-17 has
the negative test.

## Errors and edge cases
- Empty or only spaces: nothing is created, the field says why and keeps the focus. Text past the limit is cut without splitting an emoji.
- Double click on Add, Keep, Archive or "Add both": it counts once.
- Closing the panel (X, Esc, a tap outside) keeps the draft until the demo closes. Esc closes the panel, and the next Esc the demo. The focus goes back to what opened
  the panel; if that is gone, to the title of the screen.
- **Back on the phone:** in Chrome on Android it should close the panel first; on an iPhone it closes the demo, as today. To check on real phones (P-036).
- The keyboard of the phone is open: the field and the main button stay in view; a panel taller than the screen scrolls inside.
- A word of 60 letters wraps; with 30 tasks the page scrolls and the header and the bar stay.
- Undoing a task after a level-up takes the level back; the panel, the header and the column say the same number.

## Decisions
- **One spec per app, phone and computer together (owner accepted, 2026-12-28).** They are the same components; the plan builds the phone first.
- **XP in the header, open on a tap (owner).** Always visible, never open.
- **Create goes straight to the panel, with a switch (AI; the owner left it free).** The first LIT opened a small menu first (New Note, New Task). The switch saves
  one tap in what is done most, and what was typed is not lost when a task turns out to be an idea. *A third option later* fits in the switch; from the fourth on, a
  menu is better.
- **Notes are a screen of the navigation (AI; the owner left it free),** as in the first LIT, and not a tab inside Today: the first screen stays for tasks.
- **A note can become a task (AI).** This is what ties the two. It is archived and not deleted, so words past the limit are not lost.
- **A note gives no XP (AI).** In the first LIT archiving gave a little. Here one block of the bar is one task, and that has to stay true.
- **The options come from the first LIT:** repeat, reminder and subtasks. "When" is only today or tomorrow, so the demo needs no calendar.
- **The bell shows reminders and nothing else (AI),** so it is not a drawing that does nothing.
- **The assistant moves from Today to the note it reads (AI).** It makes more sense there and gives the first screen back.
- **The effects go inside the progress panel (AI).** The owner had chosen the top of the content (2026-12-25). *Cost:* two taps. Somebody who asked
  the system for less motion still starts in Paused.
- **A floating button (owner),** against the correction of 2026-12-25 ("what floats never goes over the controls of an app"). AC-9 is the condition, and the
  correction in `DESIGN.md` gets this exception.
- **Geist on the whole site, not only in LIT (AI).** Three families would break the limit of `docs/architecture.md`. It is the change people see most outside LIT, so
  it is a commit of its own, easy to take back. The other shapes of P-100 stay for later.
- **"Anotação" → `note` (owner's word; the name waits for the ok):** a new row in the glossary.

## Open questions
None that stops the plan. To check in it: the license file of Geist (for `ASSETS.md`), its accents, and the weight of the pages before and after.

## Module: Front end and UX
- **Main device and network:** a phone on mobile data. LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1.
- **States:** loading and error = AC-3; empty = no notes (AC-19), no reminders (AC-21), every task done ("All done!"); success = the reaction and the message.
- **Reused:** `DemoTabs`, `ActionButton`, `RollingNumber`, `Oki`, the reactions, the drawings of the potion and the shield, the rules of `lit-state.ts`,
  `lit-progress.ts` and `lit-mode.ts`. **New and shared with the Forum later:** the header with places for an app's numbers, and the panel (a native `<dialog>`).
- **Accessibility:** WCAG 2.2 AA. Each panel has a title, takes the focus and gives it back. A box is a real checkbox, whatever its shape. An icon alone has a name.
- **Performance:** no library. The panels come with the demo, not with the page.
- **Indexing and language:** the demo has no address for search. English and pt-BR from the first commit.
