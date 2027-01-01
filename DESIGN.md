---
# Google's open DESIGN.md format (specification 0.4.0, "alpha"): github.com/google-labs-code/design.md
# Rule: this file rules the NAMES and the INTENT; the CSS (Tailwind 4 `@theme`) rules the VALUES.
# What is not decided yet stays COMMENTED OUT (with #), never as a fake value. Never invent a color, font or logo.
# Units in rem (1rem = 16px). Reference to another token: {colors.primary}.
version: alpha
name: okin.club
description: Visual identity of okin.club. Only what the landing uses (spec 002, which closes trail item F1.11); a token is created when a screen needs it.
colors:
  background: "#0A0910"
  foreground: "#F4F1FF"        # text and the white Oki
  muted-foreground: "#D2CEE8"  # secondary text
  secondary: "#211E33"         # buttons
  card: "#14121F"              # cards, app sections and showcases
  border: "#2B2740"            # discreet divider; never the only sign of a control
  ring: "#FFC53D"              # keyboard focus; the brand's crown yellow
  brand-ink: "#14121F"         # the Oki's eyes
  brand-cheek: "#FF5FA2"       # the Oki's cheeks, at 30%
  brand-outline: "#6A6494"     # strong outline: the dashed hexagon of an idea, the brim of the cap
  brand-lens-red: "#FF4F5E"    # the Tracker's glasses, left lens; life, and life lost
  brand-lens-cyan: "#22D3EE"   # the Tracker's glasses, right lens
  drawing-shade: "#CDC7E6"     # the dark side of what is white in a drawing
  drawing-line: "#A39BC8"      # the lines of a text in a drawing; the gray of what is taken back
  drawing-ink: "#14121F"       # what is dark in a drawing: a hole, a lens, a question mark
  # product: the color of the app around it, read from data-app. Outside an app: foreground.
  product-skills: "#EA8700"    # the energy to learn
  product-lit: "#3DD694"       # calm and growth, one day at a time
  product-tracker: "#3489DD"   # calm and memory: what you lived
  product-forum: "#FFE815"     # joy: the talk
  product-creators: "#EC22A1"  # love and joy: the audience
  # product-button: the product color behind a text. The same as product, but a darker tone in the two apps with white text.
  product-button-tracker: "#1F6FBF"
  product-button-creators: "#CF1689"
  on-product: "#0A0910"        # text on product-button; foreground in Tracker and Creators
  # product-text: 60% product, 40% foreground. The product color as text on a dark background.
  # LIT only, on dark: one for each attribute, always with its icon and its name, and the streak. Never on a control.
  attribute-intelligence: "#7CB8FF"
  attribute-vigor: "#FF7AC0"
  attribute-strength: "#FF8A7A"
  attribute-focus: "#FFE066"
  streak: "#FF9F43"
  # drawing-light, drawing-deep: the light and the dark tone of the product color inside a drawing ("Colors").
  # primary: to decide with the landing (its main action)
  # success, warning, danger: to decide with the first form
typography:
  caption:
    fontSize: 0.75rem   # the kit's floor: 12px, captions only
    fontFamily: Space Grotesk
  ui:
    fontSize: 0.875rem  # 14px: the effects control
    fontFamily: Space Grotesk
  body:
    fontSize: 1rem      # 16px: app names, buttons, language link
    fontFamily: Space Grotesk
  lead:
    fontSize: 1.125rem  # 18px: the sentence under the title
    fontFamily: Space Grotesk
  heading-1:
    fontSize: clamp(1.6875rem, 3.5vw, 2.75rem)
    fontFamily: Unbounded
    fontWeight: 800
    lineHeight: 1.17
  title:
    fontSize: 1.25rem   # 20px: the sentence of an app
    fontFamily: Space Grotesk
    fontWeight: 600
  heading-2:
    fontSize: clamp(1.5rem, 2.6vw, 2rem)
    fontFamily: Unbounded
    fontWeight: 800
    lineHeight: 1.2
  logo:
    fontSize: 1.625rem  # 26px
    fontFamily: Unbounded
    fontWeight: 800
rounded:
  link: 0.5rem          # the focus outline of a link that is not a button
  pill: 9999px          # buttons
  input: 1rem           # text fields
  card: 1.5rem          # cards and showcases
  section: 2rem         # the section of an app
spacing:
  base: 0.25rem         # the Tailwind scale (1 = 0.25rem)
components:
  button-secondary: { backgroundColor: "{colors.secondary}", textColor: "{colors.foreground}", typography: "{typography.body}", rounded: "{rounded.pill}" }
  button-product: { backgroundColor: "{colors.product-button}", textColor: "{colors.on-product}", typography: "{typography.body}", rounded: "{rounded.pill}" }
  input: { backgroundColor: "{colors.card}", textColor: "{colors.foreground}", typography: "{typography.body}", rounded: "{rounded.input}", height: 3rem }
  input-search: { backgroundColor: "{colors.card}", textColor: "{colors.foreground}", typography: "{typography.lead}", rounded: "{rounded.input}", height: 3.5rem }
---

# DESIGN.md

This project's visual identity, for people and for agents. Read it before creating or changing a screen.
Design tools look for this file at the project root.

## Overview
Calm, dark and playful: a white character on an almost black page, dressed for each app, with that app's color
as a soft light behind its section. For anyone aged 13 and over, mostly on a phone.

## Colors
Dark mode only (ADR 0003). White on almost black does the work. Each app has **one** color, `product`, used
only on its button, its costume, its light and its two drawings, on what is drawn inside its showcase and its demo, on its word
across the page, on its reactions, on its dots in the rain and on the picture of the bad day (LIT). `ring`
is the brand's own strong color and marks the keyboard focus.

- **The exception of LIT** (spec 015, AC-24b): each of its four attributes has its own color (`attribute-*`), always beside its icon and its name, and
  the streak is orange (`streak`). `product` stays only for what acts or advances: buttons, a task done, bars, the level.
- `product` comes from the closest `data-app` attribute (`skills`, `lit`, `tracker`, `forum`, `creators`): a
  component never names an app's color.
- **Why these five** (2026-12-28, `docs/research/color-of-each-app.md`): each one has a reason that fits its app, in the file header above, and any two of them
  can be told apart by people with the three kinds of color blindness.
- **Text on the color of an app** is `on-product` over `product-button`, always the two together. It is dark in Skills, LIT and Forum, and white in Tracker and
  Creators, whose button is a darker tone: on their own blue and pink neither dark nor white reads well. With the mouse on it the button turns
  `foreground`, and its text `background`.
- The opening writes with `background` straight on `product`: large letters, on the color itself.
- White never goes over `product` in a drawing or a costume of the Forum: on its yellow it is 1.1:1. What is written there is dark.
- Colored text on a dark background is `product-text`, never `product`: the Creators pink on a card is only 4.7:1.
- **The tones of a drawing.** The one color of the app has a light and a dark tone, in flat areas, never a gradient. They are made from
  `product`, so a drawing never names a color. They are for drawings only, and are not the light behind a section (`product-light`).

  | Where | Light tone | Dark tone | The rest |
  |---|---|---|---|
  | The ten drawings | `drawing-light`: 58% product, 42% `foreground` | `drawing-deep`: 64% product, 36% `background` | white is `foreground`, with `drawing-shade` on its dark side |
  | The same, in the opening, on the app's own color | 60% product, 40% `background` | `background` | what had the product color is `#1D1928`; `drawing-ink` is the product color; `drawing-line` is `#8D85B3` |
  | The paint of a reaction | 52% product, 48% `foreground` | 62% product, 38% `background` | the locks that catch the light in "next step": 55% product, 45% the dark tone |
  | The smoke of a reaction | `foreground` | 40% product, 60% `foreground` | its folds: 66% product, 34% `foreground` |

  What is taken back has no product color: `drawing-line`, with `brand-outline` as its dark tone. The line around every shape of a reaction is
  `background`.
- `border` only divides; an outline that means something is `brand-outline`.

Minimum WCAG AA contrast: 4.5:1 for normal text, 3:1 for large text, icons and outlines (`brand-outline` on
`background` is 3.7:1).

## Typography
Two families, self-hosted with `next/font`: **Unbounded** for the logo (800, and 300 for "CLUB"), the titles of
the page and of its sections and the names of the apps; **Space Grotesk** for everything else (400 for text, 500 for
names, 600 for buttons). A 12px (0.75rem) floor for captions only; interface at 14px (0.875rem); reading at 16px
(1rem). Below 19rem (a phone zoomed in) the titles go down to 1.25rem, so no word breaks in the middle.
The main sentence, in the opening, goes from 1.5rem on a phone to 2.875rem, and only there: it shares the first screen with a large Oki.

**Thai, only on `/th`** (ADR 0007). The two families have no Thai letters, so each one has a partner that draws them: **Prompt** 800 beside Unbounded, in the titles,
and **Anuphan** beside Space Grotesk, in the texts. The Latin letters stay in the fonts of the site. The titles there have a line height of 1.4, because a Thai
letter may carry marks above and below it. The header of `/th` is the one of every page, with "Roadmap" in English.

## Layout
One column up to 77.5rem wide, text aligned to the left, title up to 58rem. A fluid layout: it works from 320px
wide (the WCAG reflow criterion) up to a large screen, with no horizontal scroll, and a phone zoomed to 200%
(195px) still shows everything. The header of every page has only the logo, "Roadmap" and, apart, the language selector (spec 017). One line, always at the top; below 19rem
(304px) it has two and scrolls away. From 47.5rem (760px, the `scene` breakpoint) cards
stand side by side.

From 90rem (1440px) the page has room to spare on both sides. Beside each app, one large drawing of its world on each side, half out of the
screen, that moves slower than the page. Below 90rem the same two stand on the top edge of the window of the app instead, at its right end: the
first one 5.875rem wide, the second one 3.5rem and only from 24rem (384px) up. The page keeps a free strip for them, beside the
button or above the window. On the sides or on the window, they are decoration: hidden from a screen reader, never over a text or a control,
never in the way of a click.

## Elevation & Depth
The brand is flat: no gradient and no shadow on the logo, the Oki or a button. Two exceptions, both from the
page and not from the brand: a soft light in the app's color behind its own card or section, and a shadow under
a demo that is open over the page.

**Glass** (`glass` in `globals.css`): a see-through blurred `card`, only on what floats over an app: the bottom bar, the side menu, the create menu and the
panels. Never on a task, a note or anything else of the content. It turns solid when the system asks for less transparency or more contrast, and in a
browser without blur. The text over it keeps 4.5:1 with any content behind.

## Shapes
The hexagon with soft corners is the character; a dashed, empty hexagon is something that does not exist yet
(an idea). Buttons are pills. In LIT the pill is only on the main action of each screen or panel, and every other control is a rectangle with round
corners (spec 015, AC-25); the rest of the site follows later (P-100).

## Components
- **Button (secondary):** 48px high, pill, `secondary` background, the site's name as text. Hover: lighter
  text or background; focus: a 3px `ring` outline.
- **Button (product):** the same, with `product-button` behind and `on-product` as text.
- **Input:** two sizes, both with the `card` background and round corners of 1rem. The field of a panel (LIT) is
  56px high, with text of 18px and a `brand-outline` border; the search over a list, 44px and 16px. The search that is the main action of its screen
  (Tracker) is 56px high, with text of 18px, the magnifying glass inside and a `product` border. Text is never
  smaller than 16px: below it, an iPhone zooms in. Focus: the 3px `ring` outline of every control, with the border as
  it is.
- **Language selector** (`language-selector.tsx`, spec 017): one button that opens a list. Closed, only the globe on a phone; from 40rem (640px), the globe, the name of the language and an arrow. If the
  header gets more items, the globe alone at every width. A screen reader always hears the name. Open: the three languages, each by its own name with its flag beside it (never the flag alone: a flag is a
  country, not a language), and a check mark on the current one.
- **Effects control:** three radio buttons in a `secondary` pill, 44px high; the chosen one is `foreground`
  with dark text. On a page it opens from one small button at the bottom left corner, which names the current mode;
  the footer leaves room for it. In a demo the same button is the first line of the content, at the right, and leaves with the scroll; in LIT the three modes are in the profile.
- **Back to the top:** a round link of 44px at the bottom right corner, there only after the first screen.
- **The two corner buttons** float over any color: their focus is the yellow line with a dark one on each side. Below 19rem the effects button
  shows only its icon, so the two never touch.
- **Picture:** a photo of the theme of a course or a title, never an official cover, poster or logo. CC0 only, with a line
  in `ASSETS.md`. Text over it is white on black at 75%.
- **An app inside a demo** (LIT, spec 015; the Forum comes next). What each piece looks like:
  - **Strip:** the site's own line, 44px high (52px from 64rem), with a notice and Close. Always in view, over the app and its panels. From 64rem it has the
    switch "Computer" and "See it on a phone".
  - **Header:** the Oki and the name at the left; the streak, the bell and the level at the right. The level is a hexagon whose outline fills with the XP.
  - **Navigation:** a bar of glass that floats at the bottom, only with screens and never with an action; from 64rem, a menu at the left, with a small Oki
    at its foot. Below 19rem the bar shows only its icons.
  - **Create button:** the one pill of the screen. It floats over the bar at the right, and from 64rem it stands beside the title.
  - **Panel:** glass over a dark page, from the bottom on a phone, a window in the middle from 64rem. A title, Close and, on an inner page, Back. One at a
    time: what it offers opens as a page of the same panel.
  - **Badge:** a hexagon with an icon; the rarer the achievement, the more lines around it. One not earned has only the outline. The rarity is always written, and
    says how hard it is, never how many people have it.
- **Choice buttons:** the screens of a demo without a frame of its own, or a filter: pills with a `brand-outline` border, the chosen one
  `foreground` with dark text.
- **Oki in costume:** the same white body for every app; only the costume and the eyes change. Skills: graduation
  cap; LIT: a bolt and focused eyes; Tracker: cinema glasses; Forum: speech bubble; Creators: headphones and
  happy eyes. Without a costume it is the Okin itself.
- **App section:** the text beside the showcase from 64rem (1024px), one above the other below it; every second
  section swaps the sides.
- **Showcase:** a still picture of the app, drawn in HTML inside a window, all of it one link to the demo. The window comes
  in with the scroll; what is inside never moves and has no field.
- **Sections after the apps:** no boxes. Each one has a drawing of its own on the page's background: lines with an icon
  (principles), a scene that answers to a choice (own pace), a trail (ideas), a ground to stand on (roadmap). A box is for
  something that opens or for one item among equals, like the five apps.
- **Idea:** a stop on a dashed trail, with the hexagon in outline and asleep: it is not an app yet. It wakes up as it gets
  to the middle of the screen. The trail goes down the side on a phone and across the row on a larger screen.
- **Opening:** one app at a time, on the app's own color, which is the ground of the whole first screen. One large Oki in costume,
  two things of its world, the main sentence with the part of life the app takes care of in a dark label, and the word of the app
  crossing behind, pale. Text on the color is `background`; what has the app's color in a drawing becomes dark there, so it shows.
  Focus there is dark too: yellow does not show on orange, and even less on the yellow of the Forum. Five buttons choose the app, always with its name. In Anime a line goes around the
  chosen one. Everything fits in the first screen of a phone, with the bars of the browser there: the Oki takes the height that is left.
- **The Okis together:** the five of them, behind one tilted band with a word per app, each on the color of its app.
- **Rain:** the end of the page. The five Okis stand on the footer, in every mode. In Anime their things fall on them and pile up, once the
  person got to the floor and stopped. It has its own place and never covers a text.
- **Words across the page:** one word per app, only the outline, in the app's color. Once per page, and only a drawing:
  10% of the width of the screen, from 3rem to 8rem.
- **Logo:** the "O" with eyes, then "KIN" in Unbounded 800 and "CLUB" in 300. The "O" is 0.78 of the font
  size high and sits on the baseline.

## Do's and Don'ts
- Do: one large Oki per section. The groups are the band of the five, the rain, the small ones in the buttons of the opening and the
  ones that stand on the ground of the roadmap, one per item.
- Don't: a body in another color. Every Oki is white; only the costume carries the app's color.
- Don't: the logo's "O" and the hexagon character side by side as if both were the logo.
- Don't: gradients as brand.
- Don't copy the DESIGN.md of a real brand: it is a third party's identity.

## Motion
The Okis blink and breathe, each at its own pace. Three places move by themselves, only in Anime (spec 010): the opening, which goes to
the next app every 7 seconds, the band of the five Okis and the rain. Never two of them on the same screen. Everything else moves only as an answer to
the person, except the Tracker's example search (spec 002, AC-12). Scrolling is an answer too: a section arrives with the finger or the wheel
and stops when it stops (`src/app/scroll-motion.css`). What arrives that way never fades a text, comes from the left or from
below (the two things on the window of an app are the exception: they fall from above), and never makes the page wider.
On a phone it comes from closer, so that no word starts cut by the edge. Any motion that lasts more than 5 seconds needs a visible pause
control (WCAG 2.2.2), and pausing leaves the eyes open. Three modes: **Anime** (everything), **Simple** (only
the blink) and **Paused** (nothing). With `prefers-reduced-motion` the page starts Paused; only the person's own
choice, on this page, turns motion on. Interface transitions: 150 to 250 ms, only in Anime.

Motion is quick and has weight: a demo falls and lands in 400 ms, with a word and dust; a pressed button squashes; a card
lifts under the mouse; a bar goes a little past its place and comes back. Under a shape that moves, the place it left still answers
to the mouse.

A reaction is painted with a brush, at 24 drawings a second, and its size says how big the thing was:

| Kind | When | What is drawn | Word | Over in |
|---|---|---|---|---|
| `save`, small | something is added or saved | a line under the control, a few drops, one puff | none | 0.65 s |
| `complete`, good | something is done | one stroke around the control, drops, smoke | yes | 1 s |
| `unlock`, big | a level, a prize | a wide stroke behind, one around, a lot of smoke, the two things of the app in the air | yes, the largest | 1.45 s |
| `next` | the next step | a wide stroke to the right; the dust of the start stays behind | yes | 0.9 s |
| `undo` | something is taken back | the stroke goes back, in gray, and the paint runs down | yes, muted | 0.9 s |
| `land` | a demo hits the ground | dust from the two bottom corners of the screen | yes | 0.9 s |

- **Strokes, smoke and drops** have two flat tones and a dark line around them. The thin ends of a stroke are allowed; a star or a spike is
  not. Nothing fades: a shape leaves by getting smaller or thinner.
- **The control takes part:** it leans with the stroke and grows (in an undo it shrinks, in "next step" it also runs to the right), and a spring
  brings it back in 0.62 s. It gets at most 21px wider on each side, and an edge leans about 10px at most.
- **The white flash of the hit** is only in `complete` (0.09 s) and `unlock` (0.15 s). A control with no background of its own,
  or one that is white already (a button with the mouse on it), does not turn white: the first drawings of its stroke do.
- **The text of the control stays clear** the whole time: nothing is ever drawn over it, not even the word,
  nor over the ring of the keyboard focus.

## Voice and tone
Short, warm and concrete, with no hype and no promise of a date. In Portuguese the brand is masculine ("o
Okin") and the reader is "você".

## Units
- Fonts in `rem`, on the Tailwind scale. Floor 12px (`text-xs`), interface 14px (`text-sm`), reading
  16px (`text-base`).
- A fluid layout (`max-w-*`, `%`, `clamp()`); no fixed px width for content.

## What it inherits from the brand
From the owner's brand kit, kept outside this repository: the logo, the Oki and its expressions, the colors
above and both fonts (the kit still has the old colors of the apps: P-102). The name, the logo and the drawings are all rights reserved (ADR 0001). The token
names are this site's; one vocabulary for every Okin product is still open (P-004).

## CSS mapping (Tailwind 4)
The `front-ux-reviewer` checks this table: each name here exists in the CSS `@theme`, with the decided
value.

| Name in DESIGN.md | Variable in `@theme` | Class |
|---|---|---|
| `colors.<name>` | `--color-<name>` | `bg-<name>`, `text-<name>`, `stroke-<name>`, `fill-<name>` |
| `colors.product-<app>` | `--color-product`, set by `[data-app="<app>"]` | `bg-product`, `stroke-product`, `fill-product` |
| `colors.product-button` | `--color-product-button`: `product`, unless the app sets its own | `bg-product-button` |
| `colors.on-product` | `--color-on-product`, set again by Tracker and Creators | `text-on-product` |
| `colors.product-text` | `--color-product-text`, mixed under each `[data-app]` | `text-product-text` |
| `colors.attribute-<name>`, `colors.streak` | `--color-attribute-<name>`, `--color-streak` | `text-attribute-<name>`, `fill-streak` |
| glass | utility `glass`; the surface needs a position | `glass` |
| `drawing-light`, `drawing-deep` | `--color-drawing-light`, `--color-drawing-deep`, mixed under each `[data-app]`; `opening.css` has its own | `fill-drawing-light`, `fill-drawing-deep`, `stroke-drawing-deep` |
| `colors.drawing-shade`, `colors.drawing-line`, `colors.drawing-ink` | `--color-drawing-shade`, `--color-drawing-line`, `--color-drawing-ink` | `fill-drawing-shade`, `stroke-drawing-line`, `fill-drawing-ink`, `stroke-drawing-ink` |
| `typography.caption` | `--text-xs` (0.75rem) | `text-xs` |
| `typography.ui` | `--text-sm` (0.875rem) | `text-sm` |
| `typography.body` | `--text-base` (1rem) | `text-base` |
| `typography.lead` | `--text-lg` (1.125rem) | `text-lg` |
| `typography.heading-1` | `--text-display`, `--text-display--line-height` | `text-display` |
| `typography.title` | `--text-xl` (1.25rem) | `text-xl` |
| `typography.heading-2` | `--text-heading`, `--text-heading--line-height` | `text-heading`, through `SectionTitle` |
| `typography.logo` | none: only the logo uses it | `text-[1.625rem]` in `logo.tsx` |
| `scene` breakpoint | `--breakpoint-scene` (47.5rem) | `scene:` |
| `rounded.link` | Tailwind's own | `rounded-lg` |
| `fontFamily: Unbounded` | `--font-brand` | `font-brand` |
| `fontFamily: Space Grotesk` | `--font-sans` | `font-sans` |
| `rounded.input` | Tailwind's own | `rounded-2xl` |
| `rounded.card`, `rounded.section` | Tailwind's own | `rounded-3xl`, `rounded-4xl` |
| the light of an app | utility `product-light` | `product-light`; `--light-x` moves it to the other side |
| `rounded.pill` | Tailwind's own | `rounded-full` |
| the spring of an answer (Motion) | `--ease-spring` | none: `motion.css` and `scroll-motion.css` read it (a new button label, 220 ms; a rolling digit, 400 ms) |
| `spacing.base` | `--spacing` | `p-4` = 4 × base |

## Learned corrections
<!-- When you correct something about design in a session, the AI adds the rule and the reason here, so it
does not repeat. E.g. "A secondary button without a border disappears on a light background: use border
(2026-11-12)". -->
- Mascots in several colors together look messy: every Oki has the same white body, and only the costume has
  color (2026-12-20, changed by spec 002 on 2026-12-21).
- A bar floating over the page covered the cards on a phone (2026-12-21). What floats is one small button at the corner,
  closed until someone asks: the header stays free for the pages (2026-12-22, replaces "controls stay in the header").
- A bar full of controls on top of an app confuses (2026-12-25, spec 014): a demo has one line, with its name and Close. What floats never goes
  over the controls of an app, so in a demo the effects button is part of the content. **One exception** (owner, 2026-12-28, spec 015): the bar and the create
  button of LIT, because a phone app is used with the thumb. The condition: the content ends with free room, so every row scrolls clear of both, and
  neither covers what has the keyboard focus.
- A chat without a place to write looks unfinished (2026-12-29, spec 015): the planned assistant shows the place, clearly off ("Coming soon"), and ready
  phrases that do answer.
- Prizes need room (2026-12-29, spec 015): the achievements have a whole screen, with badges, and are not a list inside a panel.
- Motion that takes its time looks slow, not calm: 12 drawings a second and 1.5 s reactions were too much (2026-12-22).
- Cards with only text and color look like a prototype: a course or a title has a picture (2026-12-22).
- One card after another makes a page look blocked, even when each card is good (2026-12-23, spec 009): the five apps keep
  their cards, and what comes after them has none.
- What answers to the mouse needs an answer for the finger too (2026-12-23, spec 009): on a touch screen the eyes of the Okis
  follow the page.
- Pointed shapes in two layers made the answer to a click look heavy (2026-12-23, spec 010): round shapes, one layer.
  Replaced by spec 011 (2026-12-24): strokes, smoke and drops have two tones and a dark line, and a stroke may end thin. Still no star and
  no spike.
- Two bands of words moving on the same screen are too much (2026-12-23, spec 010): one band per screen.
- A line that shows the time goes around the whole shape it marks (2026-12-23, spec 010): on one side only, with a border on all
  four, it seemed to stop before the end.
- Two Okis on the same screen never breathe or blink in step (2026-12-23, spec 010): the second one gets a pace of its own.
- Good ideas do not have to compete (2026-12-24, spec 010): three openings, each in a place of its own on the page, made it
  more alive than any one of them alone. One idea per screen, several per page.
- The shadow of an Oki is on the ground, behind it (2026-12-24, spec 010).
- The first shape of a reaction is never the outline of the button (2026-12-24, spec 011): a copy of the button that grows looks like an
  effect of the interface, not like something drawn by hand.
- What happens once waits until the person can see all of it (2026-12-24, spec 011): the rain started before the person got to the end
  of the page, and most people missed it.
- Choices in a column apart from the field make a screen look like a form (2026-12-25, spec 005): what belongs to a text is chosen inside it,
  with a menu that opens where the person is typing. A button does the same thing, for who does not know the shortcut.
