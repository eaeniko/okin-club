# Spec 007: The LIT minigames in the demo

- **Size:** normal (demo logic and a new package that only downloads on Play; no data, no login)
- **Status:** draft (the look is still being judged on the private prototype)
- **Date:** 2026-12-22
- **System areas affected:** products, effects
- **Branch:** `feat/007-lit-minigames`
- **Depends on:** spec 004 (energy, modes, tabs)

## Modules applied
- [x] Security: `specs/_modules/security.md` (new package; pasted before approval)
- [x] Front end and UX: `specs/_modules/front-ux.md` (pasted before approval)

## Objective
Finishing tasks in LIT opens a short game: that is the reward. The LIT demo shows energy but has nowhere to spend it. This round adds a
shelf of small games, made with care, so a visitor understands the idea by playing.

## Out of scope
- Focus blocks, start-of-day energy, daily limits, rank and proof of a task: they need a clock, an account or a server, and belong to
  the real app (`docs/briefs/lit.md`). The demo never reads the clock (spec 004, AC-9).
- Anything bought, a random prize, an advertisement.

## Acceptance criteria (testable)
- **AC-1:** The LIT demo has a shelf with every game: its picture, one sentence, its cost and one button. No game is reached only through
  another game or a small link.
- **AC-2 (unit):** A finished task gives 1 energy, up to 5 (spec 004). A round of the arena or of the boss costs 1; the firefly walk
  costs 0. Energy leaves when the round starts and comes back if the game fails to load.
- **AC-3:** Without energy, the button says what gives energy and leads to the task list. The firefly walk stays open.
- **AC-4 (unit):** A round returns a result (won, lost, left) and nothing else. It never changes XP, energy or attributes.
- **AC-5:** Losing or leaving takes nothing and scolds nobody. At the end the main button is "Back to my list"; no round starts by itself.
- **AC-6:** Relaxed and Challenge change how hard the round is, never what the person loses.
- **AC-7:** No byte of a game, its library included, is downloaded before Play. While it loads, real progress and a way out; a failure
  offers "Try again".
- **AC-8:** It plays with touch, mouse and keyboard, on a phone standing up (390 x 780) and on a computer. Leaving the tab pauses it.
- **AC-9:** Looks: pixel and smooth; anime if the owner approves it. Changing the look never restarts the round.
- **AC-10:** No flash above three times a second in any look. In Simple and Paused, no shake, no flash and no slow motion.
- **AC-11:** A device without WebGL gets a sentence instead of the arena and the boss; the list and the rest of the demo keep working.
- **AC-12:** Nothing is stored and nothing is asked of another address: library, models and sounds come from this site. The security
  policy stays as it is (no `eval`, no `'unsafe-inline'`).
- **AC-13 (unit):** The rules of each game (damage, waves, victory) are pure functions with a seed: the same seed gives the same round.

## Data and privacy
No personal data. A best score lives only while the demo is open.

## Security (who can do what; abuse)
- **New surface:** one package, `three` (MIT), at an exact version published at least 7 days before. No server, route or input.
- **Abuse:** changing the score in the browser changes only that person's screen. In the real app the game reports and the server decides.
- **Required negative tests:** a round cannot start with 0 energy, not even by calling the function twice in a row; a second result for the
  same round is ignored.

## Errors and edge cases
- The connection drops while loading; Play pressed twice; the graphics context is lost in the middle of a round (energy comes back).
- A weak phone: the game lowers its resolution before it stutters.

## Decisions
- **The minigames are the reward for tasks (owner).** Energy per task and a cost per round, instead of "any task opens the door" (AI):
  easier to see, and it limits by itself. The other rule stays as the second arm of the real test.
- **Every paid round costs 1 (AI).** One sentence explains everything; prices per game can come when there are many.
- **No lives (AI).** Two counters for one thing confuse, and losing lives punishes.
- **The boss came from the owner's own prototype,** written again here with no storage.
- **No size limit (owner),** because it only loads on Play; AC-7 and AC-11 keep the page light and open to everyone.

## Open questions
1. Which looks stay, after the anime one is seen?
2. Names for the glossary, for the owner's ok: Energia → `energy`; Minijogo → `minigame`; Rodada → `round`.
3. The names shown to people: "Arena do foco", "Rei Soneca", "Passeio dos vaga-lumes".
