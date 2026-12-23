# Brief: LIT

Updated 2026-12-23 · from specs 002 and 004, two playable prototypes and two rounds of research. Color `#3d8bff`; the Oki has a bolt
and focused eyes. The game's own design document is private and stays in the LIT repository.

**In one sentence:** your real life becomes an RPG, and the game forgives.
**For whom:** people who want to get through the day without guilt and like RPGs.

## Decided
- The person writes the tasks, each strengthens one of four attributes, and finishing gives XP.
- Two modes: **Relaxed** (Tranquilo) and **Challenge** (Desafio) (owner). Down at any time, up only at the start of a season.
- **The minigames are the reward (owner):** finishing tasks opens a short game. Not every game has to be won. They may be of many kinds.
- Three looks: **anime** (the one the game opens in, owner 2026-12-23, still to be refined, the creatures too), pixel and smooth.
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

## Two questions, not three modes (AI; the owner decides, P-045)
- **How much does the game ask of you?** Relaxed or Challenge. It is the difficulty: what a missed day costs and how hard a fight is.
- **Do you want to be compared with others?** A switch of its own, off by default, open only in Challenge. Turned on, the person enters
  a season in which everybody starts from zero. It can be turned off at any time.
- XP and level exist in both modes and are private: they measure the person against themselves.
- So the mode with no score table is every mode, until the person asks for one. The ranking can wait: nothing built now depends on it.

## Proof that a task was done
- **Not now: a photo checked by AI.** The call is cheap (about US$ 0.20 to 4 per thousand photos, prices read on 2026-12-22). It is easy
  to fool (a photo of a screen), refuses honest people, and "anonymous" would not be true: a photo tied to an account is personal data,
  and there are strangers in it.
- **In this order:** the person's own word for everything private; a finished focus block and a friend's confirmation for a rank among
  friends; steps and workouts from the phone, later; an optional photo that never leaves the phone, as a memory.

## Platform (AI, from research on 2026-12-22; the owner decides; ADR in the LIT repository)
The version of this section from 2026-12-22 said "not Flutter" and "Electron for Steam". The owner questioned both, and the research
was done again.

- **The reason against Flutter was out of date.** [`flutter_scene`](https://pub.dev/packages/flutter_scene) now draws in 3D on phones,
  computers and the web, with what the arena needs. What is left against it: it is not at version 1 yet, and one person keeps most of it.
  [`flame_3d`](https://pub.dev/packages/flame_3d) still says it is not for production.
- **Flutter × Godot.** Flutter makes apps (lists, forms, login) and learned 3D recently. Godot makes games and can draw an app's screens
  with more work. LIT is an app with small games inside, which is why Flutter is a fair candidate and Godot is a plan for one heavy game.
- **Is a web game inside an app slow? Partly true.** On the iPhone it is held at 60 frames per second
  ([WebKit bug 294338](https://bugs.webkit.org/show_bug.cgi?id=294338), open), and the system may close the graphics when memory is
  short. No test was found that settles it for short games with few shapes, on a mid-range Android.
- **Is Electron heavy? Partly true.** It carries a browser with it. The lighter shells use the system's browser, which is weakest at 3D
  on Linux ([Tauri](https://v2.tauri.app/develop/debug/linux-graphics/)). Steam comes last: **nothing is chosen for it now**.
- **Proposed:** the app in Expo, with the three games already made inside it, because they exist and work. Second place: all of it in
  Flutter. **The test decides, not the opinion.**
- **The test:** the heaviest game, unchanged, inside a bare app, for ten minutes, on a mid-range Android about three years old and on
  the oldest iPhone we want to support. Pass: half of the time at 55 frames per second or more, 95% of the frames under 22 ms, and the
  game never closes or reloads. Fail: the same game is written once in `flutter_scene` and once in Godot, and measured the same way.
- **Downloading a game when it is first played** is allowed: Apple accepts small HTML5 games outside the app, with rules
  ([guideline 4.7](https://developer.apple.com/app-store/review/guidelines/)); Google Play accepts it in a web view. With games of a few
  megabytes, shipping them inside the app is simpler and works without internet.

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
