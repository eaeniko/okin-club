# Plan 015: LIT as a real app on a phone, a livelier one on a computer, and notes

- **Spec:** `specs/015-lit-layout/spec.md` (approved on 2026-12-28)
- **Plan approved** by the owner on 2026-12-28, with three choices confirmed: a task of tomorrow has no box, an open panel closes before the demo, and a solid surface on the phone if the glass is slow
- **Branch:** `feat/015-lit-layout`, from `main` after #42 (new colors, Space Grotesk, 70 KB of HTML)
- **How it is done:** one task at a time, each one by the `implementer` agent, then a look at its screens before the next. Phone first, computer after
- **Goal:** the tasks come first, one button creates a task or a note, and the person's numbers wait behind the level
- **Approach:** the rules are pure functions, written before any screen (tasks 1 to 3). Then the frame every app will use (strip, panel, navigation; tasks 4 and 5), then the
  screens of LIT. The layout follows the width of the **app** (container queries), not of the window: this is what lets "See it on a phone" be only CSS
- **Pictures:** `pictures/`; the spec says which ones hold for what. The color is green, the bars are continuous

## Limits every task keeps
- No new package. No clock read, nothing stored, nothing sent. English and pt-BR in the same commit.
- LIT up to 60 KB with the effects, 15 KB on arrival, 70 KB of HTML on the landing, a policy up to 8,000 characters. Tasks 5, 8 and 11 measure and write the number in the commit.
- Files up to 300 lines, a function in `.tsx` up to 100. Every control 44 px high. Text of a field 16 px or more.
- The pill only on the main action of each screen or panel (AC-25); every other control `rounded-xl`. Text on the color of the app: `bg-product-button` with
  `text-on-product`, always together.
- The other four demos do not change: their bar, tabs and effects button stay, and their tests pass untouched.
- Each task: the test first, seen failing for the right reason; the least code; `pnpm lint`, `typecheck`, `test`; one commit, staged by name.

## Decisions of this plan
1. **A panel is a native `<dialog>` opened with `showModal()`**, inside the dialog of the demo. It gives the focus trap, Esc and Back on Android. The browser places it over the whole
   window, so it is placed by CSS variables it inherits from the frame: `--app-left`, `--app-width`, `--app-top`, `--app-bottom` (the distances to the window). On a phone they are 0,
   100%, the strip and 0; in "See it on a phone", the box of the phone shape, which CSS alone can calculate because it is centered and has a known size.
   Tried on 2026-12-28 in Chromium, Firefox and WebKit: the place is right, the dark starts below the strip, one Esc closes one dialog, and the focus goes back.
2. **While a panel is open the strip shows but does not answer.** A tap on it, on Close too, closes the panel, as any tap outside; the next one closes the demo.
   The dark behind a panel starts below the strip (`::backdrop` with `inset`).
3. **Each panel has its own `ReactionLayer`.** What is outside an open modal is silent for a screen reader and is drawn under it, so the result of "Use a rest day" would be neither heard nor seen.
4. **Glass goes on a layer of its own inside each surface** (`::before`), never on the surface: `backdrop-filter` and `transform` change the place of the canvas of the reactions, which is `fixed`.
5. **One list for the three groups of tasks.** Rows and group titles are children of the same `<ul>`, with a `key` each. A task that is done moves without being created again, so the focus and the
   drawing of the reaction go with it.
6. **A task of tomorrow has no box**, only its words, which open the panel. Moving a done task to tomorrow opens it again, and its XP goes back.
7. **Friday is today.** Monday, Tuesday and Thursday done, Wednesday a rest, and the streak still opens at 6. Past days keep what happened: choosing Wednesday as a free day does not rewrite it.
8. **The cut that never splits an emoji** is the `written-text.ts` of the Forum branch, brought whole to `src/features/demos/`, with its test. When the Forum branch meets `main`, its copy leaves.

## Files

| File in `src/features/demos/` | What it has |
|---|---|
| `written-text.ts` | `cleanText(typed, limit)` (decision 8) |
| `demo-strip.tsx`, `demo-view.ts` | the strip of the site; `type DemoView = "computer" \| "phone"` |
| `demo-panel.tsx` | the panel: title, X, glass, its reactions, focus in and out |
| `demo-tabs.tsx` | gains `look: "row" \| "app"` (default `"row"`), `icons`, `foot` |
| `create-menu.tsx`, `search-field.tsx` | the button with its menu; the search of a list. No word of LIT inside: the Forum reuses them |
| `lit/lit-state.ts`, `lit/task-details.ts` | tasks and XP; when, reminder, repeat and subtasks |
| `lit/lit-notes.ts`, `lit/lit-search.ts` | notes and folders; the filter of both lists |
| `lit/lit-mode.ts`, `lit/lit-progress.ts` | gain the free days |
| `lit/lit-demo.tsx`, `lit/use-lit-act.ts` | the state, the open screen, the open panel; an action with its reaction |
| `lit/lit-header.tsx`, `lit/level-badge.tsx` | Oki, name, streak, bell, level |
| `lit/today-screen.tsx`, `lit/task-list.tsx`, `lit/task-row.tsx` | Today |
| `lit/task-panel.tsx`, `lit/task-options.tsx` | create and edit a task; "More options" |
| `lit/notes-screen.tsx`, `lit/note-row.tsx`, `lit/note-panel.tsx`, `lit/folder-row.tsx` | Notes |
| `lit/assistant-screen.tsx` | the planned assistant, a screen of its own |
| `lit/achievements-screen.tsx`, `lit/achievement-badge.tsx` | the achievements over the whole screen, opened from the profile; a badge by rarity |
| `lit/profile-panel.tsx`, `lit/free-days.tsx`, `lit/bell-panel.tsx` | the profile; the bell |
| `lit/attribute-tag.tsx` | the icon, the name and the color of an attribute |

**Leave:** `today-tab.tsx`, `hero-tab.tsx`, `task-form.tsx`, `attribute-picker.tsx`, with their tests. `mode-tab.tsx` becomes `mode-choice.tsx` (same content, inside the profile);
`attribute-choices.tsx` stays, inside "More options".

## Tasks

### Task 1: a task with a day, a time and steps (AC-14, AC-15)
- **Files:** `written-text.ts`, `lit/task-details.ts`, `lit/lit-state.ts`, `lit/lit-progress.ts` + tests
- **Gives:**
  ```ts
  type TaskWhen = "today" | "tomorrow";
  type TaskRepeat = "never" | "daily" | "weekly" | "monthly";
  type Subtask = Readonly<{ id: string; text: string; isDone: boolean }>;
  type TaskDetails = Readonly<{ when: TaskWhen; reminder: string | null; repeat: TaskRepeat; subtasks: readonly Subtask[] }>;
  type LitTask = /* today's fields */ & TaskDetails & Readonly<{ isAttributeChosen: boolean }>;
  type TaskEntry = TaskDetails & Readonly<{ text: string; attribute: Attribute | null }>; // null: automatic
  addTask(tasks, entry: TaskEntry, origin?): readonly LitTask[];
  editTask(tasks, taskId, entry: TaskEntry): readonly LitTask[];
  toggleSubtask(tasks, taskId, subtaskId): readonly LitTask[];
  isSubtaskDone(task, subtask): boolean;
  readTodayTasks(tasks): readonly LitTask[];
  readReminders(tasks): readonly LitTask[]; // today, not done, by time
  ```
  `SUBTASKS_MAX = 5`; a reminder is one of `REMINDER_TIMES = ["08:00", "12:00", "15:00", "19:00", "21:00"]`
- [x] Tests: a task of tomorrow is not in "2 of 4", the energy, the XP, the streak or the end of the day; with only tomorrow's left open, today is done
- [x] Tests: `isSubtaskDone` is true for every subtask of a done task; undone, `[true, false, false]` is `[true, false, false]` again; all three done leaves the task open; no XP from them
- [x] Tests: `editTask` with `attribute: null` guesses again from the new words, with a chosen one keeps it; "I know myself" is still earned by a chosen attribute different from the
  first; a done task moved to tomorrow has `isDone: false`; a sixth subtask and an empty one are refused; the cut at 60 never splits an emoji
- [x] Samples: "Pay the electricity bill" has the reminder 19:00, "Go to the gym" three subtasks with one done ("Warm up", "Weights", "Stretch" / "Aquecer", "Pesos", "Alongar")
- [x] Commit: `feat(demos): a task of lit with a day, a reminder, a repeat and subtasks`

### Task 2: the free days (AC-5a)
- **Files:** `lit/lit-mode.ts`, `lit/lit-progress.ts`, `lit/hero-week.tsx`, `lit/hero-texts.ts` + tests
- **Gives:** `type WeekDay` (moves to `lit-mode.ts`); `Pace` gains `freeDays: readonly WeekDay[]`; `FREE_DAYS_MAX = 2`; `toggleFreeDay(pace, day): Pace`; `DayState` gains `"free"` and `"ahead"`;
  `TODAY: WeekDay = "friday"`; `readWeek(state): readonly { day: WeekDay; state: DayState }[]`
- [x] Tests, in Challenge: Friday free and no task done, the streak stays 6 and the rests kept 1; Friday free and one task done, 7; Friday not free and one of four done, 6
- [x] Tests: a third day is refused; a day chosen twice leaves; the week opens as done, done, rest, done, open, free, free; with none chosen, Saturday and Sunday are "ahead"
- [x] Tests: a rest day used on a free day is refused (nothing to spend); in Relaxed the free days change neither the streak nor the week
- [x] "free" / "livre" is written inside the mark of the day, and said to a screen reader
- [x] Commit: `feat(demos): free days that hold the streak of lit`

### Task 3: notes, folders and search (AC-17 to AC-19)
- **Files:** `lit/lit-notes.ts`, `lit/lit-search.ts` + tests
- **Gives:**
  ```ts
  type LitNote = Readonly<{ id: string; text: string; folderId: string | null; isArchived: boolean }>;
  type Folder = Readonly<{ id: string; name: string }>;
  type Notebook = Readonly<{ notes: readonly LitNote[]; folders: readonly Folder[] }>;
  addNote(notebook, typed, folderId): Notebook;      editNote(notebook, noteId, typed, folderId): Notebook;
  setArchived(notebook, noteId, isArchived): Notebook;
  addFolder(notebook, typed): Readonly<{ notebook: Notebook; folderId: string | null }>;
  cutToTask(text): string;                           // up to 60, at the last whole word
  findTasks(tasks, query): readonly LitTask[];       findNotes(notes, query, folderId): readonly LitNote[];
  ```
  `NOTE_MAX = 280`, `FOLDER_NAME_MAX = 24`, `FOLDERS_MAX = 12`
- [x] Tests: newest first; line breaks kept; empty or only spaces changes nothing; `<b>hi</b>` stays those nine characters
- [x] Tests: "idéias" opens "Ideias" and creates nothing; the 13th folder is refused; a name cut at 24
- [x] Tests: `cutToTask` puts line breaks as spaces, cuts at the last whole word, and a single word of 80 letters at 60
- [x] Tests: search with `foldText`, in a word of the task, of a subtask, of a done task and of an archived note; a note of another folder is not found; "!!!" filters nothing
- [x] Samples, newest first, in the words of `pictures/phone-create-and-notes.jpg`; the first one is the sentence the assistant reads. English: "Today I need to buy fruit and study English." (no folder),
  "A reading corner by the window, with the old lamp" (Home), "A name for the cat: Pixel" (Ideas)
- [x] Commit: `feat(demos): notes and folders of lit, and a search for both lists`

### Task 4: the strip of the site and the frame (AC-1, AC-3, AC-23a)
- **Files:** `demo-strip.tsx`, `demo-view.ts`, `demo-stage.tsx`, `demo-content.tsx`, `demo-landing.tsx`, `demo-registry.ts`, `src/app/demo-frame.css`, the dictionaries + tests; `tests/e2e/demo-frame.spec.ts`
- **Gives:** `APPS_WITH_FRAME: readonly AppId[] = ["lit"]` in `demo-registry.ts`: only these get the strip. What the stage gives a demo is `DemoRootProps`, which is `DemoProps` with `effectsTexts: EffectsTexts` (changed in task 4: about 25 parts of the demos use `DemoProps` only for the language). The box
  `.demo-app` (`data-view`, a container named `app`) around the demo, with the four variables of decision 1
- [x] e2e: the strip has only the notice and Close at 390 px, and the long notice with the switch from 1024 px; the exact texts of AC-1. In Portuguese: "Prévia: a versão final deve mudar" and
  "Isto é uma prévia. A versão final pode mudar, e provavelmente vai."
- [x] e2e: with the script of the demo held back, and with it refused, the strip and Close are in the same place, to the pixel, as after it arrives
- [x] e2e: "See it on a phone" gives a box 390 px wide and at most 844 high, centered; at 1280 × 600 it is shorter and scrolls inside; what was typed in a field is still there after the switch
- [x] The switch is two radio buttons with a name, like the effects control. The state lives in the stage, and the demo is never mounted again
- [x] The `h2` of the dialog is in the strip, for a screen reader only. The dust of the landing uses `[data-landing-mark]` (the name in the header of the app), or the `h2` without it
- [x] Test, with a dialog inside the dialog: closing the inner one does not close the demo. React hands `onClose` of the inner to the outer: the outer answers only when
  `event.target === event.currentTarget`
- [x] Commit: `feat(demos): a strip of the site over an app, and its phone view`

### Task 5: the panel and the navigation (AC-6, AC-10, AC-24a, AC-25)
- **Files:** `demo-panel.tsx`, `demo-tabs.tsx`, `create-menu.tsx`, `src/app/globals.css`, `src/app/demo-frame.css`, `motion.css` + tests; `tests/e2e/demo-panel.spec.ts` (`@every-browser`)
- **Gives:**
  ```ts
  DemoPanel({ app, locale, title, closeText, onClose, onBack?, children })
  CreateMenu({ label, closeText, items: readonly { id: string; name: string; icon: ReactNode }[], onChoose })
  ```
  The utility `glass`: `card` at 80%, blur of 16 px, on `::before`
- [x] Unit test beside `app-colors.test.ts`: `foreground`, `muted-foreground` and the green of LIT keep 4.5:1 over `card` at 80% on top of `foreground`, the lightest thing that can be behind
- [x] e2e: solid with `prefers-reduced-transparency`, with `prefers-contrast: more`, in forced colors, and inside `@supports not (backdrop-filter: blur(1px))`
- [x] e2e: the panel comes from the bottom at 390 px, stands in the middle at 1280, and stays inside the shape in the phone view; taller than the screen, it scrolls inside
- [x] e2e: Esc closes the panel and keeps the demo; the second Esc closes the demo. The focus goes back to what opened it, or to the title of the screen if that is gone
- [x] e2e: with the panel open, a press on Close of the strip closes only the panel (decision 2)
- [x] The menu: arrows, Home, End, Enter; Esc and a tap outside close only the menu (`preventDefault` on the `keydown`, or the browser also closes the demo); the focus returns to the button
- [x] `DemoTabs` with `look="app"`: a bar at the bottom under 64rem of the app, a menu at the left from there. The same tab list and keys; the tests of today pass untouched
- [x] Measure the blur: scroll Today with the processor 6 times slower, with and without glass. More than 4 ms a frame apart, and the phone gets the solid surface. Write both numbers in the commit
- [x] Commits: `feat(demos): a panel that stays inside its app`, `feat(demos): the bottom bar, the side menu and the create button`

### Task 6: the header and Today (AC-1, AC-2, AC-7, AC-8, AC-9, AC-17b, AC-24b)
- **Files:** `lit/lit-demo.tsx`, `lit/use-lit-act.ts`, `lit/lit-header.tsx`, `lit/level-badge.tsx`, `lit/today-screen.tsx`, `lit/task-list.tsx`, `lit/task-row.tsx`, `lit/attribute-tag.tsx`, `lit/lit-icons.tsx`,
  `lit/weekly-quest.tsx`, `search-field.tsx`, `globals.css`, texts + tests; `tests/e2e/lit-layout.spec.ts`
- [x] `DemoTabs` gains `head`, as `foot`: from 64rem the Oki and "LIT" stand at the top of the side menu (`pictures/computer-today.jpg`), and not again in the header (found in task 5)
- [x] A change of screen animates only the list: `CreateMenu` floats, and inside something that moves it would float in the wrong place (found in task 5)
- [x] Tokens, each 4.5:1 on `card` by the test of task 5: `attribute-intelligence #7CB8FF`, `attribute-vigor #FF7AC0`, `attribute-strength #FF8A7A`, `attribute-focus #FFE066`, `streak #FF9F43`
- [x] Component: the level says "Level 4, 60 of 100 XP. Open your profile"; after the third task, "Level 4, 80 of 100 XP..."; undone, 60 again
- [x] e2e at 390 × 844, `/` and `/pt`: the first task starts at 260 px or less and the bottom of the fourth is above the bottom bar. At 195 px the name, the level and Close fit, and the streak
  is not shown below 22rem
- [x] Component: "To do", "Tomorrow" and "Done", an empty group without its title. Finishing a task moves it to "Done" with the focus still on its box (decision 5)
- [x] Component: the search says "1 task" and "2 of 4 done" does not change; the first Esc clears it; "Nothing found" has a button that clears
- [x] e2e: scrolled to the end, the last row is clear of the button and of the bar; walking with Tab, neither covers what has the focus
- [x] Commit: `feat(demos): the new today of lit, with the level in the header`

### Task 7: create and edit a task (AC-10 to AC-13, AC-16)
- **Files:** `lit/task-panel.tsx`, `lit/task-options.tsx`, `lit/lit-demo.tsx`, texts + tests; `demo-loops.spec.ts`
- **Uses:** `DemoPanel`, `CreateMenu`, `TaskEntry`. **Gives:** `TaskPanel({ locale, entry, onEntry, onSave, onClose, isNew })`; the draft lives in `LitDemo`, so closing keeps it
- [x] Component: Enter with "Study English" creates it; the word "Intelligence" is not in the panel before "More options"
- [x] Component: the five options in the order of AC-12; each one opens in the place of the list, with Back, and then shows its choice; the attribute goes from "Intelligence · automatic" to "Focus" and back
- [x] Component: a tap on a task opens it with "Save" and the options open; a chosen attribute stays when the name changes, an automatic one follows it
- [x] Component: only spaces creates nothing, says why (`aria-invalid`, the reason in the description) and keeps the focus; a double click on "Add" creates one
- [x] The panel gives each new subtask an id of its own, and offers only the times of `REMINDER_TIMES` (found in task 1)
- [x] Every field: `spellCheck={false}`, `autoComplete="off"`. "Nothing is saved: it is a demo" beside the button
- [x] After "Add" the panel closes first, and the reaction is drawn on the new row. A task saved for tomorrow is drawn on its row there
- [x] e2e: the loop create, edit, finish, with the keyboard only (`@every-browser`)
- [x] A task added during a search clears the search, or the new row could be hidden by it (found in task 6)
- [x] During a search only what it found shows: the quest of the week and the assistant leave until it is cleared (`pictures/phone-search-and-progress.jpg`; found in task 6)
- [x] The attribute on a row is only an icon and a word: `AttributePicker` and its arrow leave, and the words of the task open the panel. The box alone finishes it
- [x] The position of AC-7 has only 4 px to spare: nothing above the list grows (found in task 6)
- [x] Commit: `feat(demos): one panel to create and edit a task of lit`

### Task 8: the notes and the assistant (AC-6, AC-17 to AC-20)
- **Files:** `lit/notes-screen.tsx`, `lit/note-row.tsx`, `lit/note-panel.tsx`, `lit/folder-row.tsx`, `lit/assistant-screen.tsx`, `lit/planned-assistant.tsx`, `lit/lit-demo.tsx`, `lit/lit-icons.tsx`, texts + tests; `demo-privacy.spec.ts`
- [x] Component: `<b>hi</b>` appears literally and the page has no new `b` element; line breaks show
- [x] Component: "Make it a task" opens the task panel with the cut words; closing leaves the note where it was; "Add" archives it. The note remembered for this is forgotten on closing,
  so a later new task archives nothing
- [x] Component: "Archived" is closed at first; "Bring back" returns the note to its folder; an empty folder and a list with no note each say so, the second with Create
- [x] Component: a new note starts in the open folder; a repeated folder name opens the one that exists; at 12 folders the "+" says why it is off
- [x] Component: the navigation is Today, Notes, Assistant; the assistant leaves Today. "Planned" is beside its title, there is no field, "Add both" works once and stays used after a change of screen,
  and archiving the sample note changes nothing there
- [x] Until task 9, the achievements are one more part of the temporary profile, so nothing is lost between the two commits
- [x] e2e: the three names fit the bar at 195 and 320 px, in both languages
- [x] e2e: what was typed in a note and in a folder is in no storage, address or request
- [x] Commits: `feat(demos): notes of lit, in folders, that can become a task`, `feat(demos): the assistant of lit on a screen of its own`

### Task 9: the profile and the bell (AC-4, AC-5, AC-5b, AC-5c, AC-21)
- **Files:** `lit/profile-panel.tsx`, `lit/free-days.tsx`, `lit/mode-choice.tsx`, `lit/achievements-screen.tsx` (the old `achievements-tab.tsx`), `lit/achievement-badge.tsx`, `lit/lit-progress.ts`, `lit/bell-panel.tsx`, `lit/hero-week.tsx`, texts + tests; `effects.spec.ts`
- [x] Component: "2 more tasks and you reach 5", "1 more task and you reach 5" after one more; the number is `Math.ceil((LEVEL_XP - xp) / TASK_XP)`
- [x] Component: in Relaxed the rest days and "Use a rest day" are not there; the four attributes have icon, name, level and bar
- [x] Component: with today free, "Use a rest day" is not there; a rest already used today stays used when Friday becomes free (found in task 2)
- [x] Component: free days, mode and effects open in the same panel, with Back, and the row then shows the choice. The two modes keep the words the landing compares (`own-pace.test.tsx`)
- [x] Component: "Achievements" is a row of the profile with "1 of 5" from the state; one more earned makes the row say so. A press closes the panel and opens the whole screen with the focus on its title;
  Back opens the profile again; a press on the name already chosen in the navigation leaves the Achievements too
- [x] Unit: `RARITIES = ["common", "rare", "epic"] as const`, and each achievement has one: `firstRest`, `ownTask`, `selfKnowledge` common; `sevenDays` rare; `nextLevel` epic
- [x] Component: each badge has its name, "Common", "Rare" or "Epic" ("Comum", "Rara", "Épica"), how to earn it, and "Earned" or "Not yet"; no percentage and no number of people
- [x] e2e: the grid fits at 195, 320, 390 and 1280 px, in both languages, and in the phone view
- [x] Component: the bell is named "Reminders, 1 for today" and has a dot; its task done, "Reminders, none for today", no dot, and the panel says there is none; it always says that the demo sends no notice
- [x] The sentence of the assistant loses its quotation marks: it now stands in the bubble of a conversation (found in task 8)
- [x] LIT weighs 55,680 of 60,000 bytes after task 8: measured after each commit here, and what the old Hero, Mode and progress card leave behind goes with them
- [x] e2e: the effects changed in the profile hold on the page after the demo closes
- [x] e2e: "Use a rest day" is announced and drawn over the panel (decision 3)
- [x] Commits: `feat(demos): the profile of lit, behind its level`, `feat(demos): the achievements of lit, with a rarity each`, `feat(demos): the reminders of lit`

### Task 9b: the assistant answers three ready phrases (AC-20, AC-20a, AC-20b; owner, 2026-12-29)
- **Files:** `lit/assistant-screen.tsx`, `lit/assistant-replies.ts`, `lit/assistant-texts.ts`, `lit/lit-state.ts`, `lit/lit-demo.tsx`, texts + tests; `demo-loops.spec.ts`, `lit-notes.spec.ts`
- [x] Unit: the answer to each phrase from the tasks of the moment; "What do I do first?" with a reminder, without one, with only tomorrow's left, and with all done
- [x] Component: a phrase pressed becomes a message, leaves the choices and is answered; the focus lands on the answer or on its button; the conversation is there after a change of screen
- [x] Component: "Add both" and "Add it" work once each, on a double click too; the task of the internet enters with the reminder 19:00 and the bell counts it
- [x] Component: no element of the screen has the role of a text field; "Coming soon: write here" takes no focus; "Planned" and "no AI" are in view
- [x] e2e: the three phrases with the keyboard only; at 195, 320, 390 and 1280 px, in both languages, it fits and nothing covers the focus
- [x] The button of the rest day fits one line at 390 px in English too, with "Not today: use a rest day" (found in task 9)
- [x] The weight is measured before and after; the limit stays 60 KB. LIT weighs 57,857 bytes after task 9, and tasks 10 and 11 still come: this one stops at 58,900
- [x] Commit: `feat(demos): the assistant of lit answers three ready phrases`

### Task 10: the computer (AC-22, AC-23, AC-23a)
- **Files:** `lit/lit-demo.tsx`, `lit/today-screen.tsx`, `lit/oki-companion.tsx`, `demo-frame.css`, `motion.css` + tests; `tests/e2e/lit-layout.spec.ts`
- [x] e2e at 1280 × 800: the list is at most 736 px wide, the search above it, Create beside the title, the quest one line below; the level appears once on the screen
- [x] e2e: in the phone view at 1280 px the layout is the one of 390 px, and a new task written on one view is on the other
- [x] The Oki at the foot of the menu says the line of `readOkiLine`; it jumps once on a task done, in Anime only; in Paused `getAnimations()` of the menu is empty
- [x] `readOkiLine` counts only the tasks of today; with none, or on a free day, it does not say "All done!" (found in tasks 1 and 2)
- [x] Commit: `feat(demos): lit on a computer, with the oki beside the tasks`

### Task 11: the landing and the whole (AC-24, AC-26, "What must not break")
- **Files:** `lit/lit-showcase.tsx`, `tests/e2e/accessibility.spec.ts`, `demos.spec.ts`, `demo-bar.spec.ts`, `reactions.spec.ts`, `reaction-controls.spec.ts`, `weight.spec.ts`; the files that leave
- [x] The still picture: the header, "2 of 4 done" and the four tasks, from the starting state, with no field and no control
- [x] axe on each screen and with each panel open, at 195, 320, 390 and 1280 px, in both languages, forced colors included; a word of 60 letters and 30 tasks
- [x] At 195 px in pt-BR "Automático" does not break in the middle of the word, in the choices of the attribute (found in task 7)
- [x] `demo-bar.spec.ts` keeps testing the other four; every reaction control of LIT is in `reaction-controls.spec.ts`
- [x] `pnpm lint:dead` finds nothing left of Hero, Mode and the old form
- [x] Commits: `feat(demos): the landing shows the new today of lit`, `test(e2e): every screen and panel of lit`

## Where it can go wrong for a person
Not written in the spec; each one has its test in the task named.
1. The keyboard of the phone is open and "Add" is under it: with a window 390 × 430, the field and the button are both in view (task 7).
2. A task finished while the search is on: it stays in the results, now done, and the count does not jump (task 6).
3. A note being edited while its folder is not the open one: after "Keep" the list opens the folder of the note, so it does not seem lost (task 8).
4. The view changes to the phone with a panel open: the switch is behind the panel, so it closes first; the draft stays (task 5).
5. The text of the browser at 200%: the strip, the header and the bottom bar grow, and the list still has room to scroll at 390 px (task 11).

## Final check (before opening the pull request)
- [x] The four checks, `pnpm lint:dup`, `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`, with one suite at a time and three workers
- [x] AC-1 to AC-26 have a test, except AC-24b and AC-25 (looked at) and "Back on the phone" (P-036)
- [x] Every screen looked at by eye, phone and computer, both languages, Anime and Paused, beside `pictures/`
- [x] Reviewers: quality, front end and UX
- [x] `DESIGN.md`: the glass, the panel, the strip, the colors of the attributes, the exception of the floating button; `docs/system/products.md`, `effects.md`, `site.md`; `specs/README.md`: "done"
- [x] `docs/pending.md`: P-085 and P-086 looked at again (the assistant and the buttons that leave changed place); P-101 keeps only the Forum
- [ ] The new texts read by the owner, with the preview

## After the reviews (2026-12-29)
Two reviewers read the whole branch (quality; front end and UX): nothing blocking, three important points, all fixed here with the small ones.
- Esc with a search on closed the demo when the focus was not in the field; now the first Esc only clears the search.
- Each demo downloaded the effects engine three times. One download now: LIT went from 59,389 to 39,601 bytes, and the other four lost about 20,500 each.
- The keyboard of an iPhone could cover the button of a panel; the panel goes up (`use-keyboard-lift.ts`). Not seen on a real iPhone: P-105.
- What this plan says and is no longer so: `hero-week.tsx` is `profile-week.tsx`, and the title of a group of tasks is inside its first row, not a row of the list.
- Left for later: P-106 to P-108.
