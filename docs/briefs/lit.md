# Brief: LIT

Updated 2026-12-22 · from specs 002 and 004, two playable prototypes and two rounds of research. Color `#3d8bff`; the Oki has a bolt
and focused eyes. The game's own design document is private and stays in the LIT repository.

**In one sentence:** your real life becomes an RPG, and the game forgives.
**For whom:** people who want to get through the day without guilt and like RPGs.

## Decided
- The person writes the tasks, each strengthens one of four attributes, and finishing gives XP.
- Two modes: **Relaxed** (Tranquilo) and **Challenge** (Desafio) (owner). Down at any time, up only at the start of a season.
- **The minigames are the reward (owner):** finishing tasks opens a short game. Not every game has to be won. They may be of many kinds.
- The two looks of the arena, **pixel and smooth, both stay** (owner, 2026-12-22); a third, anime, is being tried.
- The game should help people do their tasks without forcing whoever wants to play a little (owner). How is what the test below answers.

## Energy: the rule to test (AI, from research; the owner decides)
> Finish something, get 1 energy. 1 energy is 1 round. You hold up to 5. The firefly walk is always free.

| Item | Value |
|---|---|
| Finished task | +1, at once, up to 3 a day |
| Finished focus block | 25 min = 1, 50 or 60 min = 2, up to 4 a day |
| Storage | 5; kept overnight; never expires |
| Start of the day | Relaxed fills up to 3, Challenge up to 1 (it tops up, it does not add) |
| By waiting, paying or watching an ad | never |
| What a round gives | score and looks only: never XP, energy or rank |
| After a round | the main button is "back to my list"; nothing starts by itself |

**Lives:** none. Losing a round takes nothing away.
**Making up tasks to farm:** made pointless instead of hunted. Invented tasks give at most three short rounds a day; one grant per task
per day, and undoing takes it back; XP is private, full up to 300 a day and then a quarter; the clock is the server's.
**Rank, later:** only in Challenge, only if the person turns it on, among friends, by days of consistency and not by volume. It is the
only place where proof matters. No global rank at launch.
**The game reports, the app decides:** a minigame returns a result and never grants anything itself.

**Two-week test, about ten adults:** half start with the rule above and half with "finish one task and the door opens for three
rounds", then swap. Good signs, set beforehand: 8 of 10 explain the rule without help; half of the rounds are followed by a finished
task within 15 minutes; at most 2 of 10 speak of guilt. Task names and diagnoses are never recorded.

## Proof that a task was done
- **Not now: a photo checked by AI.** The call is cheap (about US$ 0.20 to 4 per thousand photos, prices read on 2026-12-22). It is easy
  to fool (a photo of a screen), refuses honest people, and "anonymous" would not be true: a photo tied to an account is personal data,
  and there are strangers in it.
- **In this order:** the person's own word for everything private; a finished focus block and a friend's confirmation for a rank among
  friends; steps and workouts from the phone, later; an optional photo that never leaves the phone, as a memory.

## Platform (AI, from research; the owner decides; ADR in the LIT repository)
- **Not Flutter.** Its 3D is not ready for production (`flame_3d` says so itself), Steam support is weak, and the games already made
  would be written again.
- **Proposed:** the app in Expo (phones, widgets, notifications), the games in TypeScript and three.js inside it, and the same games in
  Electron for Steam when that day comes. **Plan B** for a heavy game: Godot.
- **Before deciding:** ten minutes of the arena on a weak Android phone (4 GB). Go: 55 frames per second or more, and a drop under 20%
  after ten minutes. Stop: under 40.
- New games ship as app updates, inside the app: that is what the stores accept.

## Art
- 3D models drawn small on a coarse grid give the pixel look and move well. Frame-by-frame pixel art by AI is where it is weakest.
- Blender works from scripts, with no connector; a connector gives the AI eyes, not hand. Aseprite is for a person to finish the key
  drawings. Ready models with a free license (CC0) are a good start.
- **The "no AI art" promise cannot stand as it is** while shapes are written by an AI: Steam asks for it to be declared. A promise that
  can be kept: "characters and key art are made or finished by people, and we say where AI helped". Only if it is true.

## Law, to read again before launch
- Rewards for time of use, forced waits and hidden stopping points are read as a push to excessive use for whoever may be a minor
  ([Decreto 12.880/2026](https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12880-18-marco-2026-798813-publicacaooriginal-178481-pe.html)).
- Streaks with a central role point to an age rating of 16
  ([Ministry of Justice guide](https://www.gov.br/mj/pt-br/assuntos/sua-protecao/sedigi/publicacoes/guia-de-seguranca-por-design.pdf)).
- Paid random boxes are forbidden where minors are likely
  ([Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm)).
- Google's Gemini API may not be used in an app that minors are likely to reach ([terms](https://aistudio.google.com/docs/terms)).
