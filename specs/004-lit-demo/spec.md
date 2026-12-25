# Spec 004: A fuller LIT demo, the demo tabs and "at your own pace"

- **Size:** normal (demo logic and one landing section; no data, no login, no new package)
- **Status:** approved (owner, 2026-12-22: "ja pode lançar em paralelo pra começar a fazer", after answering the open
  questions). The choices marked "AI" wait for the owner's review on the preview.
- **Date:** 2026-12-22
- **System areas affected:** products, site (`docs/system/products.md`, `site.md`), `DESIGN.md`, the glossary in
  `docs/architecture.md`
- **Branch:** `feat/004-lit-demo`
- **Companion file:** `texts.md` (the new words, in both languages)
- **Order:** this spec owns the shared pieces that specs 005 (Forum) and 006 (Creators) use: it merges first. The tab bar is for LIT and
  Creators; the Forum has screens with Back (corrected on 2026-12-23, as spec 005 says).
- **Two pull requests (2026-12-23):** part 1 has the shared pieces, the landing section and the rules (AC-1, 2, 4, 13, 16 to 21, and the
  rule of AC-6 to 8, 10 and 11). Part 2, after the look is approved, has the LIT screens (AC-3, 5, 9, 12, 14, 15 and the rest of those).

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`
- [ ] Security, Privacy, Back end, Data, Infra, Mobile: no trigger (see Security)
- [ ] AI inside the app: the assistant is a scripted example; no model is called

## Objective
The LIT demo shows one loop (write a task, finish it, see XP). The prototype (canvas v4) shows what makes LIT different:
a game that forgives, a streak held by rests, and a mode you pick. This round brings that in, adds the tab bar the LIT,
Forum and Creators demos share, and puts on the landing a section that says, with two buttons, that each person uses
Okin at their own pace: with pressure if they want it, without if they don't (P-045, P-048).

## Out of scope
- **The minigame** (spec 007: a survivors-like game with its own art, downloaded only when the person presses Play,
  with a loading screen). Here, energy is shown and filled, never spent.
- The weekly boss (it needs a way to show a group without inventing users), rankings and leagues, an app reacting to
  another (P-048), anything bought or sold, any date (seasons have none here).
- Moving the Skills and Tracker screens to the new tab bar (new pending item). Opening a demo on a given tab by address.
- An AI, a microphone or a field for the assistant (P-044).

## Acceptance criteria (testable)
**Demo tab bar (`src/features/demos/demo-tabs.tsx`, shared)**
- **AC-1 (component):** It renders a `tablist` with a name; each tab has `role="tab"`, `aria-selected` and
  `aria-controls`; the panel has `role="tabpanel"` and `aria-labelledby`. Only the chosen tab is in the Tab order, and
  Tab from it goes into its panel.
- **AC-2 (component):** Left and Right move to the previous and next tab and choose it (wrapping at the ends); Home and
  End go to the first and last. A click or a tap chooses. It knows no app: tab ids and names come from the caller.
- **AC-3:** At 320 px, at 200% zoom on a 390 px phone and on a wide screen the bar wraps instead of scrolling sideways;
  each tab is at least 44 px high; the chosen one stands out with the system's forced colors too. The keyboard test runs
  in Chromium, Firefox and WebKit.
- **AC-4 (component):** Changing tabs keeps what the person did: a finished task is still finished when they come back.

**LIT demo**
- **AC-5:** The demo opens on Today, with tabs Today, Hero, Achievements and Mode. Above the tabs, on every tab: level and
  XP bar, energy, streak, rests and the current mode. Each number has a text name for a screen reader, not only an icon.
- **AC-6 (component):** On a task, the attribute button opens a group with the four attributes (`aria-expanded`).
  Choosing one sets it, closes the group and returns the focus to the button; Esc closes it unchanged; only one row is
  open at a time. The guess while typing stays as in spec 002, AC-11.
- **AC-7 (unit):** The weekly quest "Read 100 pages" starts at 60 and counts 10 for the reading task; undoing it gives
  the pages back. Energy goes up 1 per finished task, up to 5, and back down on undo. Both are counted from the tasks,
  never kept.
- **AC-8:** The assistant card is marked "Planned". It shows one fixed sentence and the Oki's reply naming two tasks and
  their attributes. "Add both" adds them through the same guess, once; afterwards it says they were added and does
  nothing. The card says that there is no AI on this page and that nothing enters the list without confirmation. It
  has no field and no microphone.
- **AC-9:** Hero shows the Oki with a line that changes with the tasks left (none, one, several) and with a rest used,
  the four attributes, and a week of seven days with one past rest day and today open. The week is the same on any date:
  the demo never reads the clock (unit test with a faked date).
- **AC-10:** In Challenge, "Today didn't work out: use a rest" marks today as a rest, the streak goes from 6 to 7, rests
  from 1 to 0, and the button then says the rest was used and does nothing. In Relaxed the header shows no rests and
  the button gives way to one line: a bad day changes nothing.
- **AC-11 (unit):** Achievements are counted from the state: first rest (earned at the start), 7 days in a row (a rest
  today), your own task (add one), "I know myself" (change an attribute), the next level. Each shows "Earned" or
  "Not yet" in text; one earned by an action is named in that action's result message, and undoing the action takes it
  back.
- **AC-12:** Mode shows two cards, Relaxed and Challenge, each with what it asks of you, and a "What if today goes
  wrong?" button (`aria-pressed`) that adds, in both cards, what a bad day does. The demo starts in Challenge.
- **AC-13 (unit):** Going down (Challenge → Relaxed) applies at once. Going up (Relaxed → Challenge) is only marked
  "from the next season", and a second press unmarks it. No date appears.
- **AC-14 (component):** Neither language of the demo has a price, a shop, a bought item, a month or a date, a ranking,
  another person's name, or the word AI outside the sentence that says there is none.
- **AC-15:** Every new action has its reaction and its result message (spec 002, AC-15 and AC-17); the showcase draws
  the header of the demo's starting state.

**Landing section "At your own pace"**
- **AC-16:** Between the five apps and the ideas, a section with a title, one sentence, two buttons (Relaxed, Challenge;
  Relaxed chosen) and the chosen mode's card: what it asks and what a bad day does. Arrow keys switch. It works with
  JavaScript off and adds no JavaScript to the page (radio buttons read by the CSS).
- **AC-17:** It speaks of how Okin is designed and names LIT, which is planned, as the first app with the two modes. No
  date, no "available", no number of users. A link opens the LIT demo (`#try-lit`).
- **AC-18:** pt-BR from day one: "No seu ritmo", "Tranquilo", "Desafio" (`texts.md`).

**Shared motion (the finish the owner asked for, 2026-12-22)**
- **AC-19 (component):** `src/features/demos/rolling-number.tsx`: when a number changes, in Anime each digit rolls to the new
  one in at most 500 ms; in Simple and Paused it changes at once. A screen reader reads the whole number, never the
  digits one by one. The LIT header uses it (level, XP, energy, streak, rests); the Forum and Creators may.
- **AC-20:** One spring curve, `--ease-spring`, written with the CSS `linear()` function: it passes the target once and
  settles. New motion of specs 004 to 006 uses it. No library and no JavaScript for it.
- **AC-21 (component):** When an `ActionButton` changes its label, in Anime the new label slides in within 250 ms and the
  button does not move what is around it; its accessible name changes once. In Simple and Paused it just changes.

**What must not break:** spec 002 AC-9 (nothing stored, no request to another origin; `demo-privacy.spec.ts`), AC-20
(axe with each demo open and closed), AC-21 (keyboard, 320 px, 200% zoom, 44 px), AC-23 to AC-25 (the security policy:
no `style` attribute in the HTML, so bars stay SVG; the policy under 8,000 characters in the build), AC-27 (15 KB of our
JavaScript on arrival, 60 KB for the LIT demo with the effects; `weight.spec.ts`); spec 003 AC-1 to AC-3 (motion).

## Data and privacy
None. A task typed in the demo stays in memory until it closes and is shown as text. The assistant is fixed text.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger. No input leaves the page, no route, variable, package or new origin.

## Errors and edge cases
- A long task name wraps inside its row and inside the attribute group; it never widens the screen.
- "Add both" pressed twice, or by a double click: the two tasks enter once.
- Undoing a task after a level-up takes the level and its achievement back.
- The attribute group open while the person changes tabs: it is closed when they come back.
- Paused: no motion, every result still in text.

## Decisions
- **Two modes, Tranquilo and Desafio (owner).** Not three. Down at any time, up only at the start of a season, with no
  date (P-045). The prototype's "you never lose anything you bought" and its season date are not carried over (owner).
- **Vercel Hobby is not a constraint for this round (owner):** the move to Pro is planned.
- **English names `relaxed` / `challenge` (owner, 2026-12-22: ok):** two new rows in the glossary of `docs/architecture.md`.
- **One horizontal tab bar for every width (AI).** The prototype's side menu on wide screens would need the bar to
  change orientation and keys at a breakpoint; a bar that wraps works everywhere. On wide screens Today uses two columns.
- **Tabs choose on arrow keys (AI):** the panels are local and instant, so focus and choice move together.
- **Hero and Achievements are separate tabs (AI);** the prototype mixed them in one.
- **The demo starts in Challenge (AI),** so going down at once and the rest are both visible.
- **The landing section is a principle of Okin with LIT as the first example (owner, 2026-12-22)**, placed before the
  ideas (AI), built like the effects control (radio buttons with `autocomplete="off"`), so it costs no JavaScript.
- **Look first (owner, 2026-12-22).** The owner judges a playable prototype, outside the repository, before any more
  screen is built; the security and performance rounds come after the look is approved. The fixed security rules hold in
  every round. Tasks 5 to 9 of the plan wait for that answer.
- **Motion learned from a reference, rebuilt here (owner asked; AI chose the three pieces).** The owner sent a video of
  interface animations. What makes it good is not the amount of motion: the object itself tells the result (a digit
  rolls, a button becomes its own answer) and settles like something with weight. No code or drawing was copied.
- **Texts after the review of part 1 (AI, 2026-12-23; the owner reads them on the preview):** "folga" is "rest day" in English everywhere;
  "Quanto o jogo exige" instead of "cobra", which also means "charges money"; the link says "Try the LIT demo", because the demo has no
  modes yet; the principle "Rest without guilt" says what happens in each mode, instead of "a bad day does not reset anything", which
  Challenge contradicts.
- **Energy is the ticket to the minigame (owner):** the game is what finished tasks give. Its rules are in spec 007.
- **Assistant named "Assistant", not "voice assistant" (AI):** voice needs a provider of its own (P-044).
- **Split by panel (AI):** a file per tab, the header and the assistant; state rules in pure files; no file over 300
  lines, no function over 100 in `.tsx` (`docs/architecture.md`).

## Changes after approval
- **2026-12-25, AC-9 to AC-11 (AI, in automatic mode; decision D-15):** finishing every task of today also counts the day. The streak goes from 6 to
  7, Sunday is "done", no rest is spent, "7 days in a row" is earned, and a line takes the place of the rest button. Before, only giving
  up the day moved the streak.

## Open questions
None. How much a missed day costs in Challenge belongs to the LIT design (P-045); the demo only states an example.
