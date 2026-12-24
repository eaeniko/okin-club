# Plan 011: Reactions with a brush, finer drawings, and a rain that waits

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. One task at a time, with the `implementer` agent; steps use
> checkbox (`- [ ]`) syntax.

**Goal:** a reaction says how big the thing was, ten finer drawings are seen on every screen, and the rain waits for the person.

**Architecture:** the canvas engine of `src/lib/effects/` stays (24 drawings a second, one canvas, three reactions a second); its shapes are
replaced and the control starts to move with the Web Animations API. The ten drawings become `<symbol>`s written once in the page and ten files made from the same source.
The five Okis of the rain are the ones already in the HTML: the script only moves them.

- **Spec:** `specs/011-landing-refinement/spec.md` (approved on 2026-12-24)
- **Branch:** `feat/011-landing-refinement`

## Global constraints
- Limits of `docs/architecture.md`: file 300 lines, function 60 (100 in `.tsx`), 4 parameters, complexity 12, no one-letter names, no magic numbers in `.ts`
  (a named table of constants, as in the code of today).
- The security policy does not change: no `style=""` in the HTML, no `data:` and no `blob:` picture, no `<style>` inside an SVG file.
- No new package. Our JavaScript: at most 15 KB in the first load, 60 KB per demo. Compressed page: at most 45 KB. CLS under 0.1.
- Code, comments and tests in English. A test name starts with `spec 011, AC-N:`.
- "The three engines" are Chromium and Firefox here, and WebKit in CI: it does not run in the sandbox.
- Commits: Conventional Commits, no attribution lines. Stage by name, never `.env.example` nor the placeholders of the sandbox.

**The prototype.** "The page" below is the owner's private comparison page, style "Mistura" (`MIX`). Its source is not in this repository (no link here
either): the session that runs this plan gives the implementer the path of a local copy, and gets it back from the page if it is gone. The numbers of the page are what the owner approved:
port them as they are, in named constants. The code is not to be pasted: it has one-letter names and functions that do too much.

## Review focus
What the spec implies and is most likely to bite a person. Each line has a test in the task named.
1. Quick clicks on the same control: it ends straight and in its place, never stuck leaning (Task 4).
2. The flash with a mouse over the button, which is already white by then: the text never has the color of its background (Task 4).
3. The largest word on a screen of 320 px: whole, inside the screen (Task 2).
4. A phone that turns while the Okis wait, or in the middle of the rain: they stay on the floor (Task 8).
5. No connection when the pictures or the rain should arrive: the reaction happens, the Okis stand, the button tries again (Tasks 6 and 8).

## Files
| File | What it is responsible for |
|---|---|
| `src/lib/effects/reaction-kinds.ts` | kinds, lives, words |
| `src/lib/effects/reaction-tones.ts` (new) | the tones made from the color of the app |
| `src/lib/effects/draw-smoke.ts` (new) | puffs, clouds |
| `src/lib/effects/draw-dust.ts` (new) | dust of the start, dust of the ground |
| `src/lib/effects/draw-brush.ts` (new) | a stroke along a path, the wide stroke, the paths (around, under) |
| `src/lib/effects/draw-drops.ts` (new) | a drop of paint, the drops that leave a stroke |
| `src/lib/effects/draw-things.ts` (new) | the things of the app in the air, and loading their files |
| `src/lib/effects/draw-shapes.ts` | which of these each kind uses; the erased control. `draw-burst.ts` is deleted |
| `src/lib/effects/control-motion.ts` (new) | how the control leans, runs, flashes and comes back |
| `src/lib/drawing-files.ts` (new) | `DRAWING_ORDERS` and the address of each drawing |
| `src/app/[lang]/_components/drawings/<app>-drawings.tsx` (5, new) | the two drawings of an app |
| `src/app/[lang]/_components/drawing-sheet.tsx` (new), `app-drawing.tsx` (from `app-drawings.tsx`) | the ten `<symbol>`s; one `<use>` |
| `public/drawings/<app>-<order>.svg` (10, new) | the same drawings as files, for the canvas |
| `src/app/[lang]/_components/window-objects.tsx` (new) | the two things on the window |
| `src/app/[lang]/_components/floor-watch.ts` (new) | tells when the floor is on the screen and the page is still |

## Tasks

### Task 1: the real controls of LIT, on the page (AC-7; done by the session, not by the implementer)
No code of the site. **The owner looks before Task 2 starts.**
- [x] Add to the page, at 320, 390 and 1280 px: a task of LIT with a short name and one with a name that fills the row (the reaction starts from the box and the name
  together, 28 px high), the chip of the attribute, the votes of the Forum, and a demo landing. Pressed, they squash as in `motion.css` today (1.05 x 0.88).
- [x] The controls without a background of their own (row of LIT, votes) cannot turn white: there, the first drawings of the stroke are white instead.
- [x] Check with a script at the three widths: nothing painted over the name, no sideways scroll, no error. 30 cases, 0 px over a control; the same check on a
  version without the erased control fails in 10 of 10.
- [x] Give the owner the link (approved on 2026-12-24). Write the numbers that changed under "Decisions" of the spec; commit `docs(specs): ...`.

### Task 2: kinds, times and words (AC-1, AC-5, AC-8)
- **Files:** `reaction-kinds.ts`, `reaction-engine.ts`, `draw-label.ts`, `src/components/ui/{still-gain,reaction-layer}.tsx`, `src/features/demos/forum/forum-demo.tsx`; tests
  beside them, `draw-label.test.ts` (new), `tests/e2e/reactions.spec.ts`.
- **Produces:** `SOUND_WORDS: Record<Locale, Record<ReactionKind, string | null>>` (`save` is `null`); `DrawnReaction.word: string | null`;
  `wordScale(moment: Moment): number` in `draw-label.ts`.
- [x] Failing tests:
  - `REACTION_LIVES_MS` is `{ complete: 1000, unlock: 1450, save: 650, next: 900, undo: 900, land: 900 }` (replaces the rule of spec 003 in `reaction-rate.test.ts`).
  - `reaction-layer.test.tsx`: `save` plays with `word: null` in both languages; the other words do not change.
  - `forum-demo.test.tsx`: a vote against is `save`; a vote taken back is `undo`; from "for" straight to "against" is `save`.
  - `wordScale`: 1.9 at 0 s, 0.92 at 0.13 s, 1 ± 0.02 in the middle of the life, 0 at the end; muted (`undo`), it never goes over 1.1.
  - Nothing fades: a canvas that writes down `globalAlpha` sees only 1 in `drawWord` and `drawGain`.
  - `reaction-layout.test.ts`: a word of 330 x 90 on a screen of 320 x 568 ends inside the screen, above or below the control.
- [x] Run `pnpm test`, watch them fail.
- [x] Code:
  - Word sizes: complete 43, unlock 67, next 36, undo 30, land 44 px. The whole word arrives at once (no letter by letter): the landing of the page (`paint` in the prototype).
  - Without a word, the gain takes the place of the word, with the call `StillGain` already makes to `placeReaction`.
  - The gain comes and goes by its size. In the still modes it stays at least 0.8 s, as today: `SHORTEST_STILL_GAIN_MS = 800`.
  - The engine erases the controls **after** the words too: a word that arrives from close to the eye passes over them.
- [x] `reactions.spec.ts`: Forum's downvote is now `save`; add a Forum case for `undo` (the same button, pressed before). Two cases have the same app: put the kind in the test names.
- [x] `pnpm test`, `pnpm build`, `pnpm test:e2e reactions --project=chromium` pass. Commit `feat(effects): each reaction has its own time, and a small one has no word`.

### Task 3: brush, smoke and drops (AC-1, AC-2, AC-5)
- **Files:** `reaction-tones.ts`, `draw-smoke.ts`, `draw-brush.ts`, `draw-drops.ts`, `draw-shapes.ts`, `shape-primitives.ts`, `reaction-timing.ts`, `reaction-engine.ts`, `src/app/globals.css`;
  delete `draw-burst.ts`; tests `reaction-tones.test.ts` (new), `draw-shapes.test.ts` (rewritten: its rule of spec 010, "only round shapes", is replaced by AC-2).
- **Produces:**
  - `mixColors(color: string, other: string, part: number): string` (hex of 3 or 6 digits in, `#rrggbb` out); `createTones(colors: ReactionColors): ReactionTones` with
    `ink, base, light, deep, stroke, paper, smoke, smokeShade, smokeFold, gray, grayShade, grayFold`; `ShapeScene.tones`.
  - `snapOut(part: number): number` in `reaction-timing.ts` (`snap` of the prototype).
  - `drawPuff(ctx, puff, tones)`, `drawClouds(ctx, scene, time, clouds)`, `drawStartDust(ctx, scene, time)`, `drawGroundDust(ctx, scene, time)`.
  - `type StrokePath = (part: number) => Point`; `pathAround(scene, ring): StrokePath`; `pathUnder(scene): StrokePath`; `drawStroke(ctx, path, stroke)`; `drawWideStroke(ctx, scene, stroke)`.
  - `drawDrop(ctx, drop)`, `drawSpray(ctx, scene, time, spray)`.
- [x] Failing tests:
  - `mixColors("#ffffff", "#000000", 0.5)` is `#808080`; `mixColors("#fff", "#000", 1)` is `#ffffff`; a tone of Skills is not the one of LIT.
  - With a stand-in for `Path2D` and for the canvas that writes down points, `roundRect` and `globalAlpha`, for every kind and at 0.06, 0.15, 0.3, 0.6 s:
    `roundRect` is never called (AC-2); `globalAlpha` is never under 1 (AC-5); something is drawn at 0.06 s.
  - Everything has left at the end: for every kind, at its life plus 0.06 s, nothing is drawn.
  - The size tells how big it was: at 0.2 s, the farthest point from the control is nearer in `save` than in `complete`, and nearer in `complete` than in `unlock`.
- [x] Run `pnpm test src/lib/effects`, watch them fail.
- [x] Code, by kind, from the prototype:

  | Kind | From the prototype |
  |---|---|
  | `save` | `BRUSH.small`, one `puff` |
  | `complete` | `clouds` (6), `circle` with `brush`, `spray` (16) |
  | `unlock` | `swipe`, `clouds` (11), `circle` with `brush`, `spray` (20); the things come in Task 6 |
  | `next` | `pass`, `dust` (6) |
  | `undo` | `BRUSH.undo`, three gray puffs to the left |
  | `land` | `MIX.land`: nine puffs in each bottom corner of the screen |

  The gray is `--color-drawing-line: #a39bc8`, which Task 5 uses too. It goes in `@theme static`: Tailwind drops a color that no class uses, and the canvas would read nothing. What nothing uses any more (`fadeDrawing`, `THIN_INK_WIDTH`, `popOut` if so) leaves.
- [x] `pnpm test`, `pnpm lint`, `pnpm lint:dead`, `pnpm lint:dup` pass. Commit `feat(effects): reactions painted with a brush, with smoke and drops`.

### Task 4: the control takes part (AC-3, AC-4, AC-7)
- **Files:** `control-motion.ts` (new, with its test), `reaction-engine.ts`, `draw-shapes.ts`, `src/features/demos/lit/task-row.tsx` (`press` and `relative` on the box and name),
  `tests/e2e/reaction-controls.spec.ts` (new), `tests/e2e/reactions.spec.ts`.
- **Produces:** `FLASH_MS: Record<ReactionKind, number>` (complete 90, unlock 150, the others 0); `controlFrames(kind: ReactionKind, room: ControlRoom): Keyframe[]` with
  `ControlRoom = Readonly<{ width: number; height: number; right: number }>`; `moveControl(control: Element, kind: ReactionKind): () => void` (what it gives back stops it);
  `eraseButton(ctx, scene, matrix: DOMMatrix)`.
- [x] Failing unit tests of `controlFrames`: the first frame of `next` goes to the right and the last one of every kind is `none`; `land` has no frames; in a control 300 px wide no frame is more than 21 px wider
  on each side; no lean moves an edge more than 10 px; with `right: 6`, `next` runs at most 3 px. Every value of `FLASH_MS` is at most 150, and 0 outside `complete` and `unlock`.
- [x] Failing e2e, at 320 and 390 px, for each real control (Add, a checkbox with a short name, one with a name that fills the row, the chip, the votes for, against and taken back, "Next stage"):
  - At every drawing, no painted pixel in the protected area. The area is the control at rest, a grid of points, each one taken through the `transform` the control has at that moment: the box
    of `getBoundingClientRect` is larger than a control that leans, so `recordReaction` of `reactions.spec.ts` starts to use the same measure (in `tests/e2e/protected-area.ts`).
  - The page and the part of the demo that scrolls never get wider than themselves.
  - Three clicks 80 ms apart: 1.5 s later `transform` is `none` and the box is the one of before.
  - Pressed and let go outside: no reaction, box as before.
  - While `complete` and `unlock` flash, with the mouse over the button and without it, `color` is never equal to `background-color`.
- [x] Watch them fail, then code:
  - Frames of the prototype's `jump` (36 steps in 0.62 s): lean -5, -13, -20, 9 and -22 degrees, growth 0.07, 0.15, 0.26, -0.1 and 0.05 (save, complete, unlock, undo, next), run 22 px in `next`,
    all of them cut by the limits of the tests. Numbers of Task 1 win.
  - The flash is `background-color: paper; color: ink` on a control with a background of its own; on the others, `tones.base` and `tones.light` are `paper` while it lasts.
  - The engine starts and stops the movement with the shot (a new reaction, `stop`, a change of mode). The place of the control at rest is the center of its box less the shift of its `transform`, with
    the `width` and `height` of its computed style.
- [x] `pnpm test`, `pnpm build`, both e2e files pass. Commit `feat(effects): the control leans with the stroke and springs back`.

### Task 5: the ten drawings (AC-9, AC-12)
- **Files:** `drawings/*.tsx`, `drawing-sheet.tsx`, `app-drawing.tsx`, `drawing-files.ts`, `opening.tsx`, `side-objects.tsx`, `rain-scene.tsx`, `page.tsx`, `globals.css`, `opening.css`, `public/drawings/*`;
  tests `drawings/drawings.test.tsx`, `tests/e2e/drawings.spec.ts` (new).
- **Produces:** `DRAWING_ORDERS = [0, 1] as const`; `type DrawingOrder`; `drawingFile(app: AppId, order: DrawingOrder): string` → `/drawings/lit-0.svg`; `<DrawingSheet />`;
  `<AppDrawing app order />` with the props of today, now one `<use href="#drawing-lit-0">` in a `viewBox` of 200.
- [x] Tokens in `@theme`: `drawing-shade #cdc7e6`, `drawing-line #a39bc8` (Task 3), `drawing-ink #14121f`. Under `[data-app]:not([data-app="base"])`, beside `product-text`: `drawing-light` (58% of the color, the rest
  `foreground`) and `drawing-deep` (64%, the rest `background`). `.opening-ink`, on the color of the app: product `#1d1928`, light 60% of the color with `background`, deep `background`, ink the color of the app, line `#8d85b3`. The costume of the Oki has the same class:
  its `product` stays `background`, so the drawings get a class of their own there.
- [x] Failing tests:
  - For each of the ten: the drawing, with every color class changed to the `fill` or `stroke` of that app, matches its file (`toMatchFileSnapshot`, with a path from the test's own folder); `pnpm test -u` writes the files. The file has `width` and
    `height` 200 (Firefox needs them on a canvas), at least three tones, no `style`, no `class`.
  - e2e: the page has ten `symbol[id^="drawing-"]`, no id twice, and every `use` finds its own; in the opening, on a side and in the rain a drawing has a painted size over 0.
- [x] Code: the paths of `art.js`, classes `p l d w s m k r` to the tokens above. The clip of the microphone is an id of the sheet, which has no size but is not `display: none` (a clip inside one is not applied).
- [x] All pass, `rain-scene` chunk smaller than before. Look at the opening, a side and the rain in a screenshot, in the five apps. Commit `feat(landing): ten drawings with volume, from one source`.

### Task 6: the things of the app fly (AC-6)
- **Files:** `draw-things.ts` (new, with its test), `draw-shapes.ts`, `reaction-engine.ts`, `reaction-layer.tsx` (new prop `app: AppId`), `demo-content.tsx`; `tests/e2e/reactions.spec.ts`.
- **Produces:** `loadThings(app: AppId): readonly HTMLImageElement[]`; `createReactionEngine(canvas, things)`; `ShapeScene.things`; `drawThings(ctx, scene, time)`.
- [x] Failing tests:
  - Unit: a picture that did not arrive (`naturalWidth` 0) is never drawn; `unlock` with two that did draws them; `complete` never does.
  - e2e: a demo open in Anime asks for the two files of its app and no other; in Simple and in Paused, for none; the page without a demo, for none.
  - e2e: with `/drawings/*` refused, `unlock` in LIT is still drawn and goes away, with no error of the page.
- [x] Code: `throwThings` of the prototype (nine, the near ones larger). Pass, then commit `feat(effects): the things of the app fly in a big reaction`.

### Task 7: the things on the window (AC-10, AC-11, AC-12)
- **Files:** `window-objects.tsx` (new), `showcase.tsx`, `app-section.tsx`, `scroll-motion.css`, `tests/e2e/window-objects.spec.ts` (new).
- [x] Failing e2e, both languages, at 195, 320, 360, 390, 768, 1024, 1280 and 1439 px, for the five apps, scrolled to rest:
  - The first thing is there; the second one from 384 px up. At 1440 px none of them is, and the ones on the sides are.
  - Their box touches no box of a line of text, a link or a button of the page, and does not leave its section. The page is not wider.
  - The bottom of each one is at most 6 px from the top edge of the window. `elementFromPoint` on one of them is not the drawing.
  - In Simple, in Paused and with "reduce motion", no animation and the same place.
- [x] Code: inside the link of the window (they go up with it under the mouse), `aria-hidden`, `pointer-events-none`, `min-[90rem]:hidden`. 94 px at `right: 6px` and 56 px at `right: 88px`, as on the page.
  They stand beside the "Try" button: below `lg` its row keeps free on the right the room they take, so the button and the address wrap before they touch; from `lg` to 90rem the window gets a margin above.
  In `scroll-motion.css`, the frames `stand` of the page with `view()`, without the change of opacity: they come from above and land with a squash.
- [x] Pass in the three engines (`@every-browser` on the test of the places). Commit `feat(landing): the things of each app stand on its window on smaller screens`.

### Task 8: the rain waits (AC-13 to AC-16)
- **Files:** `floor-watch.ts` (new), `rain-motion.ts`, `rain-scene.tsx`, `rain-row.tsx`, `rain.tsx`, `tests/e2e/okis-together.spec.ts`, `tests/e2e/rain-start.spec.ts` (new).
- **Produces:** `watchFloor(floor: Element, onStill: () => void): () => void` (floor on the screen and 250 ms without a scroll; once); `startRain(pit: HTMLElement): Readonly<{ pour: () => void; stop: () => void }>`.
- [x] Decisions the code follows:
  - The five Okis are written once, in `RainRow`, with `.rain-body[data-stands-up]`, and stay in the page the whole time. Their places are CSS: center at `50% + (place - 2) * min(19.5%, 1.5 * size)`, and a size of at most 16.5% of the width, so that the five fit side by side from 320 px up, with `place` from a class (`[--place:3]`),
    as the policy refuses `style`. `RainScene` has only what falls. The movement of an Oki is a shift from its CSS place, and `stop` takes it away.
  - Nothing moves before the first `pour`. `pour` puts the things above the pit again and makes the Okis hop from where they are, one after the other (260 ms, then 90 ms apart).
  - "Make it rain again" calls `pour` at once; before the code is here, it loads it and then pours, without waiting.
- [x] Failing e2e:
  - With 60% of the place of the rain on the screen for 1.5 s: every thing is still above the pit, no Oki has a `transform`. At the end of the page: they fall.
  - A scroll every 100 ms for 1 s with the floor on the screen: nothing yet; 250 ms after the last one, it starts.
  - The five elements kept before the start are the five after it, and in its first 100 ms none is more than 20 px from its place (AC-14).
  - The button with the floor out of the screen starts it. The button pressed again: more than ten things above the pile, and the same five Okis.
  - At 844 x 390 it starts. From 390 x 780 to 780 x 390, waiting and in the middle of the rain, all the Okis are inside the pit.
  - With the file of the rain refused, five Okis stand; with it back, the button makes it rain. In Simple, in Paused and without JavaScript, five Okis stand.
- [x] Code; correct `okis-together.spec.ts` where it took "five falling Okis" for "the code is here". Pass in the three engines. Commit `feat(landing): the rain waits for the end of the scroll`.

### Task 9: weight, documents and review (AC-8, AC-17)
- [x] `weight.spec.ts`: the HTML of `/` and of `/pt`, compressed with gzip, is at most 45 KB. CLS from the top to the end of the page is under 0.1 (the observer of `opening.spec.ts`).
- [x] Axe on the landing and on the five demos, both languages (`accessibility.spec.ts`), and 320 px and 200% zoom.
- [x] `DESIGN.md`: Motion (sizes, times, brush, tones with a dark line), Colors (the tones inside a drawing), Layout (things on the window below 90rem), the table of tokens, two learned corrections, all as in "Decisions" of the spec. The correction of spec 010 "round shapes, one layer" says it was replaced.
- [ ] `docs/system/effects.md` and `site.md`; `docs/architecture.md` (tree: `public/drawings/`); `specs/README.md`: done; `docs/pending.md`: P-077 leaves; journal; handoff.
- [ ] Reviewers `quality-reviewer` and `front-ux-reviewer`, one at a time; their findings fixed or written down.

## Final check (before opening the PR)
- [ ] `sh scripts/run-scripts.sh lint format:check typecheck test`, `pnpm lint:dead`, `pnpm lint:dup`, `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`: output shown.
- [ ] Every AC, 1 to 17, has a test with its number.
- [ ] PR with `Spec: specs/011-landing-refinement` and `Back-end: does not touch`. The owner opens the preview on a phone before the merge: how smooth 24 drawings a second look, the row of LIT, the things on the window, the rain.
