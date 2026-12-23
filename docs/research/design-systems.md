# Research: layout, spacing and motion in six official design systems

Checked on 2026-12-23 · Read again by 2027-06-23 (owner: every 3 to 6 months) · Written in our own words; the numbers link to their page.

Why: the owner asked for the official sources behind a post about layout guides, to use on this site and in the other Okin projects. What
rules a screen here is still `DESIGN.md`: this file is the material behind a proposal, never a rule by itself.

"Checked" marks a number read twice, by the research and again on the raw page or token file. The rest was read once.

Later this file moves to the owner's private research repository, in a folder of this site, so that every Okin project can read it. It
waits for updates of the kit (owner, 2026-12-23).

## What it says about okin.club
Measured on the built site on 2026-12-23, in both languages.

| Subject | What the guides say | okin.club today |
|---|---|---|
| Space at the sides on a phone | 16 px (Material, Atlassian) | 16 px: right |
| Size of what a finger touches | 44 px (Apple, Fluent, Carbon), 48 (Material, Fluent on Android) | 44 px or more (measured on the landing and the roadmap; the demos were only read in the code): right |
| Steps of space | 4, 8, 12, 16, 24, 32, 48 | the Tailwind scale, base of 4 px: right |
| Letters on one line of text | 40 to 60 (Material); never more than 80 (WCAG 1.4.8, level AAA) | phone 32 to 48: right; computer 45 to 87: **long** |
| Going past the place and coming back | for what moves, never for color or opacity (Material) | the new label of a button: right; the colors of buttons and cards use the same curve as the movement: **wrong** |
| Reduced motion | a fade, or no movement (Carbon is vague, Ant says nothing) | the page starts Paused: right |
| A long movement | 400 to 500 ms for something large (Carbon, Material) | 400 ms for a demo that falls and for a digit: right |

Proposals, each waiting for the owner's ok:
1. Texts on the computer up to about 60 letters a line (`max-w-165`: four sentences under a title, and the two cards of "At your own pace").
2. In `src/app/motion.css`, colors change with a plain curve; only the movement keeps the spring.
3. Two rules for `DESIGN.md`, "Motion": the one already in `specs/004-lit-demo/plan.md`, and "What leaves is faster than what enters. When
   several things enter, one starts about 20 ms after the other, all within 500 ms, and the main action comes last".

The reactions of Okin (0.9 s, an unlock 1.2 s) are longer than any interface time below. That is a choice: they are a celebration and not a
step of the task, so they never hold the person back.

## The shared core, for any project
- **Space:** 4, 8, 12, 16, 24, 32, 48 px are in every scale that was published. Small steps inside a component, large ones between parts.
- **Phone:** 16 px at the sides; targets of 48 px, 8 px apart, satisfy every one of the six; never hide a critical action.
- **Text:** 40 to 60 letters a line; a reading page up to 864 px, any other up to about 1296 px.
- **Time:** about 100 ms for a press, 150 to 200 for something small, 250 to 300 for a window, 400 to 500 for something large.
- **Leaving** takes 50 to 100 ms less than entering. Enter slowing down; leave speeding up.
- **What is seen dozens of times a day** has almost no motion, and nobody waits for an animation to end before acting.
- **Move `transform` and `opacity`**, not width, height or position.
- **Motion is never the only sign** of something, and with reduced motion it becomes a fade or an instant change.

## Where they disagree
- **Target:** Carbon 44, Apple 44 (28 at the least), Fluent 44, Material 48, Atlassian 32, Ant nothing.
- **Base:** Fluent and the code of Ant use 4; Carbon, Atlassian and Material use 8 with smaller steps; Apple publishes none.
- **Width where the layout changes:** each has its own list, so ours follows our content (`scene`, 760 px), not a brand.
- **How motion is described:** Material (since 2025) and Apple use springs; the others, a time and a curve.
- **Several things entering:** Fluent prefers one after the other (100 ms apart in the code), Carbon says 20 ms, Material moves the group as one.
- **Bounce:** Material and Ant have it; Atlassian bans it from the product. Okin keeps it, on movement only.

## Apple Human Interface Guidelines
Layout
- No published grid, scale or margin for a phone. Two sizes, compact and regular: design for the size, not for the device [H1].
- Targets: 44 × 44 pt, 28 × 28 at the least; around a control, about 12 pt with a frame and 24 without (checked) [H3].

Motion
- No times and no curves in the guide. The defaults of its code: springs of 0.5 s, with no bounce, 0.15 or 0.3 [H4]; a plain change, 0.35 s [H5].
- Avoid motion on what is done often; let people cancel it; never the only way to tell something (checked) [H2].
- Reduced motion: less bounce, fades in place of movement, no blur or depth [H3].

Status: layout page changed on 2026-09-09. All rights reserved: only our own words [H6].

## Google Material 3
Layout (checked) [G1]

| Width | Side space | Areas side by side |
|---|---|---|
| under 600 | 16 | 1 |
| 600 to 839 | 24 | 1, sometimes 2 |
| 840 to 1199 | 24 | 2 |
| 1200 to 1599 | 24 | 2 |
| 1600 and more | 24 | up to 3 |

- 40 to 60 letters a line at every width (checked) [G1]. On a phone the navigation is a bar; on a larger screen, a column at the side [G1].
- Targets: 48 × 48 (checked), 8 apart; 44 for a mouse [G5].

Motion
- Since 2025 it uses springs. For the web, as times and curves (checked) [G2]:

| | Fast | Default | Slow |
|---|---|---|---|
| Movement, calm: `0.27, 1.06, 0.18, 1` | 350 ms | 500 ms | 750 ms |
| Movement, expressive | 350 ms `0.42, 1.67, 0.21, 0.9` | 500 ms `0.38, 1.21, 0.22, 1` | 650 ms `0.39, 1.29, 0.35, 0.98` |
| Color and opacity | 150 ms `0.31, 0.94, 0.34, 1` | 200 ms `0.34, 0.8, 0.34, 1` | 300 ms `0.34, 0.88, 0.34, 1` |

- The older set, no longer maintained but still used between screens (checked) [G3]: stays 300 ms, enters 250, leaves 200; the strong version,
  500, 400 and 200.
- Color and opacity never go past their value (checked) [G2]. A group moves as one, in one direction [G4].
- Reduced motion: light fades, no parallax and no shape that turns into another (checked) [G4].

Status: pages of July to December 2026. No open license found for the site; the code of the tokens is in the Android repository. Several older
sources (`material-web`, the Android `Motion.md`) contradict the site: use the site.

## Microsoft Fluent 2
Layout
- Base of 4 px: 2, 4, 6, 8, 10, 12, 16, 20, 24, 32 px in the code (checked) [L3]; the page goes on to 56 [L1].
- Widths: 320, 480, 640, 1024, 1366 and 1920; 12 columns are common [L1]. Five ways to adapt: move, resize, flow again, show or hide, rebuild [L1].
- Targets: 44 on the web and iOS, 48 on Android (checked) [L1].

Motion
- 50, 100, 150, 200, 250, 300, 400 and 500 ms (checked) [L4]. Enter `0.1, 0.9, 0.2, 1`, leave `0.9, 0.1, 1, 0.2`, stay `0.33, 0, 0.67, 1` (checked) [L5].
- Between whole pages, a quick fade and no sliding (checked) [L2]. Motion stays in the element the person is using (checked) [L2].
- One after the other is preferred, except in a very large group (checked) [L2]; in the code, 100 ms apart and 200 ms each (checked) [L6].
- Offer a "no motion" setting (checked) [L2].

Status: no date on the site; the code of the numbers is from 2022 and 2023, MIT. The text of the site is for personal, non-commercial use [L7].

## IBM Carbon
Layout
- Base of 8 px. Scale: 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160 px (checked up to 48) [C1, C7].
- Breakpoints: 320 (4 columns), 672 (8), 1056, 1312 and 1584 (16). Space at the sides of the page: 0 on the smallest, then 16, and 24 on the
  largest, plus 16 inside each column [C2].
- The steps do not shrink on a phone; a screen picks a smaller step there (16 becomes 8) [C1].
- Touch: 44 px or more for an icon that answers a tap (checked) [C6].

Motion
- Durations (checked) [C4]: 70 ms button and switch · 110 fade · 150 small expansion · 240 expansion and notice · 400 large expansion ·
  700 darkening the background.
- Two characters: "productive" for tasks, "expressive" for the rare moment that matters [C4]. Curves (checked):

| | Productive | Expressive |
|---|---|---|
| moves and stays | `0.2, 0, 0.38, 0.9` | `0.4, 0.14, 0.3, 1` |
| enters | `0, 0, 0.38, 0.9` | `0, 0, 0.3, 1` |
| leaves | `0.2, 0, 1, 0.9` | `0.4, 0.14, 1, 1` |

- One after the other: 20 ms between table rows, everything within 500 ms; the stable part first, the main action last (checked) [C5].
- Nothing moves on a diagonal [C5].
- Reduced motion: a vague line on the page [C4]; the code does turn it off in the dialog [C10].

Status: pages of August and September 2026; release 11.123.0. Code and tokens under Apache-2.0; no license found for the text of the site.
The old repository of the site is archived: use the live site.

## Atlassian
Layout
- Base of 8 px, with half steps (2, 4, 6, 12, 20) for what is inside a component; 32 to 80 px separates the parts of a page [A1].
- Phone (320 to 479 px): 2 columns, 12 between them, 16 at the sides. From 1024 px: 12 columns, 16 and 32 (checked) [A2].
- Widest page: 1296 px; for a long text, 864 px (checked) [A2].
- Targets: 24 × 24 px for a mouse [A6], 32 px for touch [A5]. On a phone, never hide a critical action [A5].

Motion (the page says "Early Access")
- Steps of 50, 100, 150, 200, 250, 400 and 600 ms (checked) [A7]. A dialog enters in 250 ms and leaves in 200 (checked) [A7]; a popup, 150 and 100 [A4].
- What a person sees dozens of times a day stays under 150 ms [A3].
- Only `transform` and `opacity` move, never width, height or position; one or two properties at a time [A4].
- No bounce in the product, no decoration in a loop on a work screen [A5]. One thing leads the eye at a time [A3].
- Reduced motion means none: the change is instant [A3].

Status: tokens package 20.17.0 of 2026-12-17. The page's table has "enter" and "leave" swapped; the published tokens settle it.
**License:** the site's terms cover only software made for Atlassian's products and forbid derivative works (checked, terms of 2025-03-13) [A9];
the npm package says Apache-2.0 [A10]. So: learn the idea, never copy the text or the set of tokens. This is our reading, not legal advice.

## Ant Design
Layout
- 8 in the written guide [N1], 4 in the code (checked) [N5]. Scale: 4, 8, 12, 16, 20, 24, 32, 48 px (checked) [N6].
- Related things 8 px apart, neighbours 16, groups 24 [N2].
- 24 columns at every width [N1]; breakpoints at 576, 768, 992, 1200, 1600 and 1920 px [N9].
- Made for a desk: drawn at 1440 px, controls 32 px high (checked) [N5]. No rule for touch was found.

Motion
- 100 ms press and hover, 200 ms open and fade, 300 ms dialog and drawer [N4].
- Leaving is faster than entering; the items of a list leave together [N3]. Enter slowing down, leave speeding up, move with both [N7].
- Curves with a small overshoot exist: `0.12, 0.4, 0.29, 1.46` (checked) [N5].
- Reduced motion: no guidance found on the pages read.

Status: 6.7.4 of 2026-12-14, MIT. Part of the motion text is from 2019.

## Not verified
- The terms for reusing the text of the Carbon and Material sites. Until then: ideas and numbers, in our own words, with the link.
- The videos and pictures of the Carbon and Ant pages.
- What the "checked" mark does not cover was read once, by the research only.

## Sources
Apple, under `https://developer.apple.com/design/human-interface-guidelines` (read through the data file of each page): H1 `/layout` · H2
`/motion` · H3 `/accessibility`. Under `https://developer.apple.com/documentation/swiftui/animation`: H4 `/smooth(duration:extrabounce:)` ·
H5 `/easeinout`. H6 <https://www.apple.com/legal/internet-services/terms/site.html>

Material 3, under `https://m3.material.io` (a page made by JavaScript: the numbers were read in the data the site loads, build of
2026-12-17): G1 `/foundations/layout/breakpoints/overview` · G2 `/styles/motion/overview/specs` · G3
`/styles/motion/easing-and-duration/tokens-specs` · G4 `/styles/motion/transitions/applying-transitions` · G5
`/foundations/designing/overview` and its other tabs

Fluent 2: L1 <https://fluent2.microsoft.design/layout> · L2 <https://fluent2.microsoft.design/motion>. Under
`https://raw.githubusercontent.com/microsoft/fluentui/master/packages`: L3 `/tokens/src/global/spacings.ts` · L4
`/tokens/src/global/durations.ts` · L5 `/tokens/src/global/curves.ts` · L6
`/react-components/react-motion-components-preview/library/src/choreography/Stagger/utils/constants.ts`. L7
<https://www.microsoft.com/en-us/legal/terms-of-use>

WCAG 2.2: <https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html> (80 letters, level AAA) and
<https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html> (24 px, level AA)

Carbon, under `https://www.carbondesignsystem.com/building-blocks/foundations`: C1 `/spacing/overview` · C2 `/2x-grid/overview` · C4
`/motion/overview` · C5 `/motion/choreography` · C6 `/icons/guidelines`. Under
`https://raw.githubusercontent.com/carbon-design-system/carbon/main/packages`: C7 `/layout/tokens/layout.tokens.json` · C10
`/styles/scss/components/modal/_modal.scss`

Atlassian, under `https://atlassian.design`: A1 `/foundations/spacing/` · A2 `/foundations/grid/` · A3 `/foundations/motion/` · A4
`/foundations/motion/applying-motion` · A5 `/DESIGN.md` · A6 `/components/icon/usage` · A9 `/license`. A7
<https://unpkg.com/@atlaskit/tokens@20.17.0/dist/esm/artifacts/themes/atlassian-motion.js> · A10
<https://registry.npmjs.org/@atlaskit/tokens/latest>

Ant Design, under `https://raw.githubusercontent.com/ant-design/ant-design/master`: N1 `/docs/spec/layout.en-US.md` · N2
`/docs/spec/proximity.en-US.md` · N3 `/docs/spec/motion.en-US.md` · N5 `/components/theme/themes/seed.ts` · N6
`/components/theme/themes/shared/genSizeMapToken.ts` · N9 `/components/grid/index.en-US.md`. N4 <https://ant.design/design.md> · N7
<https://raw.githubusercontent.com/ant-design/ant-motion/master/language/speed.md>
