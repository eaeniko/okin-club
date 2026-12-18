---
# Google's open DESIGN.md format (specification 0.4.0, "alpha"): github.com/google-labs-code/design.md
# Rule: this file rules the NAMES and the INTENT; the CSS (Tailwind 4 `@theme`) rules the VALUES.
# What is not decided yet stays COMMENTED OUT (with #), never as a fake value. Never invent a color, font or logo.
# Units in rem (1rem = 16px). Reference to another token: {colors.primary}.
version: alpha
name: <Product name>
description: Visual identity of <product>. Pending decisions stay commented out until trail item F1.11.
colors: {}
  # primary: "#RRGGBB"        to fill in (required by the format)
  # on-primary: "#RRGGBB"     text over primary
  # surface: "#RRGGBB"        background
  # on-surface: "#RRGGBB"     text over the background
  # muted: "#RRGGBB"          secondary text
  # border: "#RRGGBB"
  # success: "#RRGGBB"
  # warning: "#RRGGBB"
  # danger: "#RRGGBB"
typography:
  caption:
    fontSize: 0.75rem   # the kit's floor: 12px, captions only
    # fontFamily: to fill in
  ui:
    fontSize: 0.875rem  # 14px: buttons and labels
    # fontFamily: to fill in
  body:
    fontSize: 1rem      # 16px: reading text
    # fontFamily: to fill in
  # heading-2: { fontFamily: to fill in, fontSize: to fill in, fontWeight: to fill in }
  # heading-1: { fontFamily: to fill in, fontSize: to fill in, fontWeight: to fill in }
rounded: {}
  # control: to fill in (e.g. 0.5rem)
  # card: to fill in
spacing:
  base: 0.25rem         # the Tailwind scale (1 = 0.25rem)
components: {}
  # button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.ui}", rounded: "{rounded.control}" }
  # input: { ... }
  # card: { ... }
---

# DESIGN.md

This project's visual identity, for people and for agents. Read it before creating or changing a screen.
Design tools look for this file at the project root.

## Overview
<In 2 or 3 sentences: the feeling the product conveys and for whom. E.g. "calm and direct, for people
who use it on the phone between one task and another".>

## Colors
<What each token color is for. E.g. "primary only on the main action, one per screen". Minimum WCAG AA
contrast: 4.5:1 for normal text, 3:1 for large text and icons.>

## Typography
<The reading and interface fonts, and when to use each size. A 12px (0.75rem) floor for captions only;
interface at 14px (0.875rem); reading at 16px (1rem).>

## Layout
<Maximum content width, grid, spacing between sections. A fluid layout: it works from 320px wide (the
WCAG reflow criterion) up to a large screen, with no horizontal scroll.>

## Elevation & Depth
<How one layer sits above another (border, shadow or background color) and when to use each one.>

## Shapes
<Corner radius of controls and cards; when to use a pill shape.>

## Components
<Button, field, card, notice, empty state, loading, error: how each one looks and its states (normal,
focus, disabled, loading).>

## Do's and Don'ts
- Do: <e.g. one main action per screen>.
- Don't: <e.g. light-gray text on white>.
- Don't copy the DESIGN.md of a real brand: it is a third party's identity.

## Motion
<Duration (e.g. 150 to 250 ms in the interface), easing, what animates and what doesn't. Respect
`prefers-reduced-motion`: with it on, only opacity changes.>

## Voice and tone
<How the product speaks: formal or light, how it writes errors and confirmations, in each language. E.g.
"Couldn't save. Try again." instead of "Error 500".>

## Units
- Fonts in `rem`, on the Tailwind scale. Floor 12px (`text-xs`), interface 14px (`text-sm`), reading
  16px (`text-base`).
- A fluid layout (`max-w-*`, `%`, `clamp()`); no fixed px width for content.

## What it inherits from the brand
<What comes from `docs/marca.md` of the root folder (`~/Projects/Okin-Club/docs/marca.md`): logo, brand
color, font. What belongs only to this project.>

## CSS mapping (Tailwind 4)
The `front-ux-reviewer` checks this table: each name here exists in the CSS `@theme`, with the decided
value.

| Name in DESIGN.md | Variable in `@theme` | Class |
|---|---|---|
| `colors.primary` | `--color-primary` | `bg-primary`, `text-primary` |
| `colors.surface` | `--color-surface` | `bg-surface` |
| `typography.caption` | `--text-xs` (0.75rem) | `text-xs` |
| `typography.ui` | `--text-sm` (0.875rem) | `text-sm` |
| `typography.body` | `--text-base` (1rem) | `text-base` |
| `rounded.control` | `--radius-control` | `rounded-control` |
| `spacing.base` | `--spacing` | `p-4` = 4 × base |

## Learned corrections
<!-- When you correct something about design in a session, the AI adds the rule and the reason here, so it
does not repeat. E.g. "A secondary button without a border disappears on a light background: use border
(2026-11-12)". -->
