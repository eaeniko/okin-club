# Spec 015: LIT as a real app on a phone, a livelier one on a computer, and notes

- **Size:** normal (the screens and rules of one demo, and the text font of the site; no data, no login, no new package)
- **Status:** approved (owner, 2026-12-28)
- **Date:** 2026-12-28
- **System areas affected:** products, effects, site (`docs/system/`), `DESIGN.md`, the glossary in `docs/architecture.md`
- **Branch:** `feat/015-lit-layout`, from `main` (not from the Forum branch: LIT can go live first)
- **Pictures:** `pictures/`, in this folder. They rule the look; this file rules the behavior. `phone-create-and-profile`, `computer-create` and `computer-phone-view` still show
  the bar in blocks and the old blue. `phone-create-and-notes`, `phone-search-and-progress` and
  `computer-create-menu` are from the round before: they hold for notes, folders, search and the open menu, not for the top, the bar, the button or the colors.
  Every picture was drawn before 2026-12-29: where the navigation shows Achievements, it is now the Assistant (AC-6).

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
On a phone the first task of LIT starts at 767 px of 844: the owner rejected the layout (2026-12-28). The tasks come first, the level and the XP go
to the header and open on a tap, and one button creates. As in the first LIT of the owner, it creates a task **or a note**, for an idea that is not a
task. The computer has the same pieces in more room, with the Oki as a character. This spec also makes the pieces the Forum will reuse.

## Out of scope
- The Forum (its own change to spec 005), the other three demos and their shapes (P-100 keeps them), the minigames (spec 007).
- Deleting a task, a note or a folder, renaming a folder, a folder inside another, pictures, voice, a real calendar.
- Any real notification, permission or alarm. Keeping anything after the demo closes.

## Acceptance criteria (testable)
**Header (the same on every width)**
- **AC-1 (e2e):** Two lines at the top. **The strip of the site:** a notice and Close (an X). On a phone "Preview: the final version will likely change"; from 64rem "This is a
  preview. The final version may change, and probably will." and the switch of AC-23a. It is always in view, over the app and its panels. **The header of the app:** Oki and "LIT", and at the right
  the streak, the bell and the level. Below 22rem the streak leaves (it is in the profile), and at 195 px the name, the level and Close still fit, with no sideways scroll.
- **AC-2 (component):** The level is a button: a hexagon whose outline fills with the XP. Its name says it all ("Level 4, 60 of 100 XP. Open your
  profile"). It changes at once when a task is done or undone.
- **AC-3 (e2e):** While the demo downloads, or if the download fails, the strip has the notice and Close; nothing moves when the rest arrives.

**Profile (a tap on the level). It takes the place of the Hero screen**
- **AC-4 (component):** It shows the level, the Oki, how many tasks are left to the next level ("2 more tasks and you reach 5"), one continuous bar
  of XP, the streak, the energy, the rest days kept (in Challenge), the week, the four attributes and, in Challenge, "Use a rest day". With one task left the sentence is in the singular.
- **AC-5 (component):** From it the person changes the free days, the mode (the content of today's Mode screen, inside the same panel, with Back) and the effects
  (the three modes). Hero and Mode are no longer screens of the navigation.
- **AC-5b (component):** The profile has a row "Achievements" that says how many were earned ("1 of 5", read from the state). A press closes the profile and opens the
  Achievements over the whole screen of the app, with its title, Back (to the profile) and the focus on the title. The navigation stays in view with the screen the person came from still chosen; a press on any of its
  names, that one too, leaves the Achievements. A new achievement keeps its reaction and its message wherever the person is.
- **AC-5c (component):** The Achievements are a grid of badges, each with its name, its rarity in words, how to earn it and "Earned" or "Not yet". One not earned has only the outline.
  The rarity says how hard it is and never how many people have it: Common (First rest, Your way, I know myself), Rare (7 days in a row), Epic (Level 5). The drawing of the badge changes with
  the rarity too, with no new color.
- **AC-5a (unit):** Free days: none, one or two days of the week, Saturday and Sunday at the start. A free day with nothing done keeps the streak the same and spends no rest day; with a task
  done, it adds one as any day. The week shows it as "free", in text and not only by color. In Relaxed nothing changes, since a bad day already changes nothing. The sample
  week is on a Friday, so both free days show.

**Navigation and Today**
- **AC-6 (e2e):** Three screens: Today, Notes, Assistant. Below 64rem they are a bar that floats at the bottom, always in view, only with screens and never with an action; from 64rem,
  a menu at the left. It is one tab list: arrows in both directions, Home and End choose, and a change of screen loses nothing.
- **AC-7 (e2e):** At 390 × 844, in both languages, the first task starts at 260 px or less (the strip, the header and the search are above it), and the four sample tasks are whole on
  the first screen.
- **AC-8 (component):** Tasks are in groups: "To do", "Tomorrow" (only if there is one) and "Done". Above them, "2 of 4 done" and one thin
  continuous bar; with no task for today, "Nothing for today" and no bar. A task done goes to "Done", and the focus stays on its box.
- **AC-9 (e2e):** The create button always says "+ Create". Below 64rem it floats above the bottom bar, at the right, and never inside it; from 64rem it is beside the title. The content ends
  with free room, so the last row can always scroll clear of both, and neither covers what has the keyboard focus.

**Create and edit (one panel)**
- **AC-10 (e2e, three browsers):** Create opens a small menu, "New task" and "New note", next to the button. Each opens its own panel (from the bottom on a
  phone, a window in the middle from 64rem) with its own fields, no switch, and the focus in the field. The menu works with arrows, Enter and Esc, and a tap
  outside closes it. On every screen it is the same menu.
- **AC-11 (component):** The panel of a new task has a name, "More options" (closed) and "Add". A name is enough: Enter or "Add" creates it. The words choose the attribute, and the
  panel does not speak of it outside "More options".
- **AC-12 (component):** "More options" is the same on a phone and on a computer: when (today, tomorrow), reminder (none or a time), repeat (never, every day, every week, every month), up to 5
  subtasks, and the attribute, last ("Intelligence · automatic"). Each opens its choices in the same panel, one at a time, never another panel over it, and then shows what was chosen.
  "Automatic" can be chosen back.
- **AC-13 (component):** A tap on a task opens the same panel to edit it, with "More options" open and "Save". An attribute the person chose stays when the name changes; an automatic one is
  chosen again. The attribute button of each row goes away: the change is made here, and the achievement "I know myself" stays as it is.
- **AC-14 (unit):** A task of tomorrow counts for nothing today: not for "of 4 done", the streak or the end of the day. A repeat and a reminder show on
  the row, with an icon and a text for a screen reader.
- **AC-15 (unit):** Subtasks show under the task, each with a box, and give no XP. A task done shows them all done; undone, each one goes back to how
  it was. All of them done does not finish the task.
- **AC-16 (component):** The panel says "Nothing stays saved: it is a demo" near its button.

**Notes**
- **AC-17 (component):** The Notes screen lists them, newest first, with three samples. "Keep" creates one: up to 280 characters, line breaks kept, shown
  exactly as typed, as text (`<b>hi</b>` appears literally). A tap opens it to edit.
- **AC-17a (component):** A note is in one folder or in none. A row of folders filters the list ("All" first); two samples, Ideas and Home. "+" creates one, with a
  name of up to 24 characters; a repeated name (case and accents ignored) opens the one that exists. The panel of a note chooses the folder, and starts with the one open
  in the list. Up to 12 folders. An empty folder says so.
- **AC-17b (component):** Today and Notes have a search each. It filters while the person types, ignores case and accents, looks at the words of the task and
  its subtasks, or of the note inside the open folder, says how many it found, and clears with an X or Esc (the first Esc clears, wherever the focus is on that screen, and does not close the demo). It also
  finds tasks done and notes archived. With nothing found, it says so and offers to clear. "2 of 4 done" never changes with a search.
- **AC-18 (component):** "Make it a task" opens the panel of a new task with the note's words, cut at the last whole word within 60 characters. Only "Add"
  creates the task, and then the note goes to "Archived". Closing changes nothing.
- **AC-19 (component):** "Archive" moves a note to a closed group, "Archived", and "Bring back" returns it. With no note, the screen says what a note is
  for and offers Create. Notes give no XP.
- **AC-20 (component):** The planned assistant is a screen of its own, with the rules of spec 004, AC-8, except its single example: marked "Planned" beside the title, no
  AI, and nothing enters the list without a press. It does not depend on the notes: archiving or editing one changes nothing here.
- **AC-20a (component):** The Oki invites the person to press one of three ready phrases. A phrase pressed becomes a message of the person, leaves the choices, and the Oki answers at once, by fixed rules:
  1. "Today I need to buy fruit and study English." It offers two tasks, with "Add both".
  2. "Remind me to pay the internet bill at 19:00." It offers one task for today with the reminder 19:00, with "Add it".
  3. "What do I do first?" It names the open task of today with the earliest reminder or, without one, the first of the list; with none open, it says that all is done, or that there is nothing for today. It adds nothing.
  Each offer works once. The conversation stays after a change of screen and leaves with the demo. The answer is said to a screen reader, and the focus is never lost.
- **AC-20b (component):** Under the conversation stands a place to write that is clearly off, with the words "Coming soon: write here". It is a drawing with a text and not a field: it takes no focus, no typing and no press,
  and the text keeps 4.5:1. The sentence that says it is a ready-made example, with no AI, stays in view near it.

**Bell**
- **AC-21 (component):** It opens a panel with the tasks of today, not done, that have a reminder, by time; one sample task has one. With none, it says
  so. It says that the demo sends no notifications. A dot on the bell, and its name, say how many there are. The clock is never read.

**Computer**
- **AC-22 (e2e):** From 64rem the task list is the center: one column, up to 46rem wide, with the search above and the weekly quest as one thin line below. The level is only in
  the header, as on the phone. No column of numbers.
- **AC-23 (e2e):** At the foot of the menu at the left, a small Oki says the sentence that changes with the tasks (the one Hero had). It blinks and breathes as every Oki, and
  answers a task done with one short jump, only in Anime. Nothing else moves by itself, and Paused stops it all.
- **AC-23a (e2e):** From 64rem, "Computer" and "See it on a phone" in the strip change the view: the same demo inside the shape of a phone, 390 px wide, with the phone layout, its bar, its
  floating button, and the panels inside that shape. The tasks, the notes and the open screen stay the same. On a screen too low for it, the shape gets shorter and scrolls inside. Below 64rem there is no
  switch.

**Look**
- **AC-24 (e2e):** Space Grotesk takes the place of Fredoka in the texts of the whole site; Unbounded, the font of the logo, stays. Still two
  families, from our own address. No text is cut or goes past its place at 195, 320, 390 and 1280 px, on the landing, the roadmap and the five demos.
- **AC-24a (e2e):** Glass (a see-through blurred surface) is only on what floats: the bottom bar, the left menu, the create menu and the panels. Tasks and notes stand on a solid
  ground. Text over glass keeps 4.5:1 with any content behind it. With "reduce transparency" or "more contrast" on in the system, or with no support for blur,
  the same surfaces are solid.
- **AC-24b:** The color of LIT is only for what acts or advances (buttons, a task done, bars, the level), and never the orange of Skills. Each attribute has its own color, always with its icon and name:
  Intelligence blue, Vigor pink, Strength coral, Focus yellow; the streak is orange. The text of each keeps 4.5:1. LIT is green, `#3DD694` (P-102, `docs/research/color-of-each-app.md`).
- **AC-25:** In LIT, the pill is only on the main action of each screen or panel. Every other control is a rectangle with round corners.
- **AC-26 (e2e):** The still picture of LIT on the landing shows the new Today, drawn from the state the demo starts with, with no field.

**What must not break**
- Spec 002: AC-9 (nothing stored, no request outside), AC-15 (each action has a reaction and a message), AC-20 (axe, here with each panel open too),
  AC-21 (keyboard, 320 px, 200% zoom, 44 px).
- Spec 004: AC-4, AC-7, AC-9 to AC-11, AC-13, AC-14 (no price, no date, no other person), AC-19 to AC-21.
- The weights: LIT up to 60 KB with the effects, 15 KB on arrival, 70 KB of HTML on the landing (P-099), a security policy up to 8,000 characters.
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
- Undoing a task after a level-up takes the level back; the profile and the header say the same number.

## Decisions
- **One spec per app, phone and computer together (owner accepted, 2026-12-28).** They are the same components; the plan builds the phone first.
- **XP in the header, open on a tap (owner).** Always visible, never open.
- **Hero becomes the profile (owner, 2026-12-28).** It is about the person, so it opens from the level and leaves the bar. It also ends the repetition: the progress panel and Hero showed the same numbers.
- **The button floats above the bar, not inside it (owner, 2026-12-28).** Apple: "Use a tab bar to support navigation, not to provide actions"
  (https://developer.apple.com/design/human-interface-guidelines/tab-bars.md).
- **The strip belongs to the site, the rest to the app (AI, from the owner's request for a notice and a phone view).** *Cost:* 44 px of a phone screen; so "Demonstration" leaves the header and Close goes up.
- **Free days (owner's idea, 2026-12-28).** daily.dev has two weekend days that never break the streak (https://docs.daily.dev/weekly-goal/); in 2017 Duolingo tested an item for the weekend: 4% more people
  came back a week later and 5% fewer lost the streak
  (https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals). The person chooses the days, because some work on weekends.
- **The create button opens a menu, and each thing has its own panel (owner, 2026-12-28),** as in the first LIT. A switch inside one panel was drawn and refused. *Cost:* one more
  tap. *Gain:* each panel has only its own fields, and a third thing to create is one more line in the menu.
- **The attribute is automatic, and can be fixed (owner, 2026-12-28).** The guess is a list of words, so it can be wrong; the person changes it in "More options" or later, and never has to look at it.
- **Folders for notes and a search in both lists (owner, 2026-12-28).** One folder per note and no folder inside a folder, to stay simple.
- **The computer is about the tasks (owner, 2026-12-28).** The colored column with the level was drawn and refused: it was bigger than the tasks and said again what the header says.
- **Glass only on what floats (owner, 2026-12-28: picture A).** Apple says the same of its own Liquid Glass: for navigation and controls, not for the content, and used sparingly
  (https://developer.apple.com/design/human-interface-guidelines/materials). *Cost:* blur weighs on a weak phone, so it is measured in the plan, and the solid look is ready.
- **Notes are a screen of the navigation (AI; the owner left it free),** as in the first LIT, and not a tab inside Today: the first screen stays for tasks.
- **A note can become a task (AI).** This is what ties the two. It is archived and not deleted, so words past the limit are not lost.
- **A note gives no XP (AI).** In the first LIT archiving gave a little. Here an idea is not something done.
- **The options come from the first LIT:** repeat, reminder and subtasks. "When" is only today or tomorrow, so the demo needs no calendar.
- **The bell shows reminders and nothing else (AI),** so it is not a drawing that does nothing.
- **The assistant is a screen, and the achievements go inside the profile (owner, 2026-12-29, after seeing the new Today).** Under a note few people would find it. The achievements are about the person,
  as the level is, so the bar keeps three names, which still fit at 320 px. They open over the whole screen and not in the panel, to have room for the badges. *Cost:* two taps to the achievements, and a screen for something still planned, so "Planned" is beside its title.
  It replaces the choice of putting the assistant under the note it reads (AI, 2026-12-28).
- **The assistant talks as a chat does, but acts on the person's own tasks (P-044).** The screen looks like a conversation. Seen without a field it looked unfinished (owner, 2026-12-29),
  so it has the place of the field, off, and three ready phrases that do answer. A field that works with simple rules was refused: it would fail on other words, and the person would blame the AI.
  A real model is a project of its own (P-044).
- **A rarity by difficulty (owner, 2026-12-29).** "Only 3% have it" would be an invented number: the demo has no people. The real LIT can say it one day, with real data.
- **The effects go inside the profile (AI).** The owner had chosen the top of the content (2026-12-25). *Cost:* two taps (they are in the profile now). Somebody who asked
  the system for less motion still starts in Paused.
- **A floating button (owner),** against the correction of 2026-12-25 ("what floats never goes over the controls of an app"). AC-9 is the condition, and the
  correction in `DESIGN.md` gets this exception.
- **Space Grotesk on the whole site (owner, 2026-12-28).** It is already the text font of the brand's covers, and the lightest file of those tried (22 KB). Three families would break the limit of
  `docs/architecture.md`, so Fredoka leaves. A commit of its own, easy to take back.
- **One continuous bar (owner, 2026-12-28).** The bar in blocks looked like the steps of a tutorial. This also ends "one block is one task" as the reason notes give no XP; they give none because an idea is not something done.
- **Color with a job (AI; the owner agreed that LIT is not orange).** `DESIGN.md` says one color per app, so the colors of the attributes need an exception there. The new colors of the family are a change of
  their own (P-102), before this one.
- **"Anotação" → `note` and "Pasta" → `folder` (owner, 2026-12-28), "Raridade" → `rarity` (owner, 2026-12-29):** new rows in the glossary.

## Open questions
None that waits for the owner. To check in the plan: how the panels stay inside the phone shape (a native modal `<dialog>` opens over the whole window), the license file of the chosen font (for `ASSETS.md`), its accents, and the weight of the pages before and after.

## Module: Front end and UX
- **Main device and network:** a phone on mobile data. LCP up to 2.5 s, INP up to 200 ms, CLS up to 0.1.
- **States:** loading and error = AC-3; empty = no notes (AC-19), no reminders (AC-21), every task done ("All done!"); success = the reaction and the message.
- **Reused:** `DemoTabs`, `ActionButton`, `RollingNumber`, `Oki`, the reactions, the drawings of the potion and the shield, the rules of `lit-state.ts`,
  `lit-progress.ts` and `lit-mode.ts`. **New and shared with the Forum later:** the header with places for an app's numbers, and the panel (a native `<dialog>`).
- **Accessibility:** WCAG 2.2 AA. Each panel has a title, takes the focus and gives it back. A box is a real checkbox, whatever its shape. An icon alone has a name.
- **Performance:** no library. The panels come with the demo, not with the page.
- **Indexing and language:** the demo has no address for search. English and pt-BR from the first commit.
