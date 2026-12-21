---
# Google's open DESIGN.md format (specification 0.4.0, "alpha"): github.com/google-labs-code/design.md
# Rule: this file rules the NAMES and the INTENT; the CSS (Tailwind 4 `@theme`) rules the VALUES.
# What is not decided yet stays COMMENTED OUT (with #), never as a fake value. Never invent a color, font or logo.
# Units in rem (1rem = 16px). Reference to another token: {colors.primary}.
version: alpha
name: okin.club
description: Visual identity of okin.club. Only what the "Under construction" page uses (spec 001); the rest stays commented out until the landing (trail item F1.11).
colors:
  background: "#0A0910"
  foreground: "#F4F1FF"        # text and the white Oki
  muted-foreground: "#D2CEE8"  # secondary text
  secondary: "#211E33"         # buttons
  border: "#6A6494"            # dashed outline of an app that is not ready
  ring: "#FFC53D"              # keyboard focus; the brand's crown yellow
  brand-ink: "#14121F"         # the Oki's eyes
  brand-cheek: "#FF5FA2"       # the Oki's cheeks, at 30%
  brand-asleep: "#8E87BD"      # closed eyes of an app that is not ready
  brand-awake: "#C9C3EE"       # the same eyes, open
  # primary: to decide with the landing (its main action)
  # success, warning, danger: to decide with the first form
typography:
  caption:
    fontSize: 0.75rem   # the kit's floor: 12px, captions only
    fontFamily: Fredoka
  ui:
    fontSize: 0.875rem  # 14px: the pause control
    fontFamily: Fredoka
  body:
    fontSize: 1rem      # 16px: app names, buttons, language link
    fontFamily: Fredoka
  lead:
    fontSize: 1.125rem  # 18px: the sentence under the title
    fontFamily: Fredoka
  heading-1:
    fontSize: clamp(1.6875rem, 3.5vw, 2.75rem)
    fontFamily: Unbounded
    fontWeight: 800
    lineHeight: 1.17
  logo:
    fontSize: 1.625rem  # 26px
    fontFamily: Unbounded
    fontWeight: 800
rounded:
  link: 0.5rem          # the focus outline of a link that is not a button
  pill: 9999px          # buttons
spacing:
  base: 0.25rem         # the Tailwind scale (1 = 0.25rem)
components:
  button-secondary: { backgroundColor: "{colors.secondary}", textColor: "{colors.foreground}", typography: "{typography.body}", rounded: "{rounded.pill}" }
  # button-primary, input, card: to decide with the landing
---

# DESIGN.md

This project's visual identity, for people and for agents. Read it before creating or changing a screen.
Design tools look for this file at the project root.

## Overview
Calm, dark and playful: one white character on an almost black page, a lot of empty space and a single
sentence. For anyone aged 13 and over, mostly on a phone.

## Colors
Dark mode only (ADR 0003). White on almost black does the work; color is a detail, never a decoration.
`ring` is the only strong color and marks the keyboard focus. Minimum WCAG AA contrast: 4.5:1 for normal
text, 3:1 for large text, icons and outlines (`border` on `background` is 3.7:1).

## Typography
Two families, self-hosted with `next/font`: **Unbounded** for the logo (800, and 300 for "CLUB") and the
page title; **Fredoka** for everything else (400 for text, 500 for names, 600 for buttons). A 12px
(0.75rem) floor for captions only; interface at 14px (0.875rem); reading at 16px (1rem).

## Layout
One centered column, title up to 58rem wide. A fluid layout: it works from 320px wide (the WCAG reflow
criterion) up to a large screen, with no horizontal scroll, and a phone zoomed to 200% (195px) still shows
everything. The Oki stands in the row of apps from 47.5rem (760px, the `scene` breakpoint); below it goes
above them, and below 19rem the apps take two columns.

## Elevation & Depth
Flat: no shadow and no gradient. A layer stands out by its background color.

## Shapes
The hexagon with soft corners is the character; a dashed, empty hexagon is an app that is not ready.
Buttons are pills.

## Components
- **Button (secondary):** 48px high, pill, `secondary` background, the site's name as text. Hover: lighter
  text or background; focus: a 3px `ring` outline.
- **Checkbox (pause control):** 16px, filled with `border` when on, so a white check mark shows in every
  browser.
- **App in the list:** dashed hexagon with closed eyes and the name below. If it has a link, hover and focus
  open its eyes.
- **Logo:** the "O" with eyes, then "KIN" in Unbounded 800 and "CLUB" in 300. The "O" is 0.78 of the font
  size high and sits on the baseline.

## Do's and Don'ts
- Do: one character in focus per screen; the others wait in outline.
- Don't: several mascots in different colors on the same screen (owner, 2026-12-20).
- Don't: the logo's "O" and the hexagon character side by side as if both were the logo.
- Don't: gradients as brand.
- Don't copy the DESIGN.md of a real brand: it is a third party's identity.

## Motion
The character may blink forever (every 3 seconds) and make one short gesture when the page opens. Nothing
else moves by itself. Any motion that lasts more than 5 seconds needs a visible pause control (WCAG 2.2.2),
and pausing leaves the character with open eyes. With `prefers-reduced-motion` nothing moves. Interface
transitions: 150 to 250 ms.

## Voice and tone
Short, warm and concrete, with no hype and no promise of a date. In Portuguese the brand is masculine ("o
Okin") and the reader is "você".

## Units
- Fonts in `rem`, on the Tailwind scale. Floor 12px (`text-xs`), interface 14px (`text-sm`), reading
  16px (`text-base`).
- A fluid layout (`max-w-*`, `%`, `clamp()`); no fixed px width for content.

## What it inherits from the brand
From the owner's brand kit, kept outside this repository: the logo, the Oki and its expressions, the colors
above and both fonts. The name, the logo and the drawings are all rights reserved (ADR 0001). The token
names are this site's; one vocabulary for every Okin product is still open (P-004).

## CSS mapping (Tailwind 4)
The `front-ux-reviewer` checks this table: each name here exists in the CSS `@theme`, with the decided
value.

| Name in DESIGN.md | Variable in `@theme` | Class |
|---|---|---|
| `colors.<name>` | `--color-<name>` | `bg-<name>`, `text-<name>`, `stroke-<name>`, `fill-<name>` |
| `typography.caption` | `--text-xs` (0.75rem) | `text-xs` |
| `typography.ui` | `--text-sm` (0.875rem) | `text-sm` |
| `typography.body` | `--text-base` (1rem) | `text-base` |
| `typography.lead` | `--text-lg` (1.125rem) | `text-lg` |
| `typography.heading-1` | `--text-display`, `--text-display--line-height` | `text-display` |
| `typography.logo` | none: only the logo uses it | `text-[1.625rem]` in `logo.tsx` |
| `scene` breakpoint | `--breakpoint-scene` (47.5rem) | `scene:` |
| `rounded.link` | Tailwind's own | `rounded-lg` |
| `fontFamily: Unbounded` | `--font-brand` | `font-brand` |
| `fontFamily: Fredoka` | `--font-sans` | `font-sans` |
| `rounded.pill` | Tailwind's own | `rounded-full` |
| `spacing.base` | `--spacing` | `p-4` = 4 × base |

## Learned corrections
<!-- When you correct something about design in a session, the AI adds the rule and the reason here, so it
does not repeat. E.g. "A secondary button without a border disappears on a light background: use border
(2026-11-12)". -->
- Mascots in several colors together look messy: one white character, the rest in outline (2026-12-20).
