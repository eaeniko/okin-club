# Research: rounded corners, and the letters of the interface

Checked on 2026-12-27 · Read again by 2027-06-27 · Written in our own words; the main sources are at the end.

Why: the owner finds the site a little childish and wants it more sophisticated and modern. The question was whether very round corners come
from Google, whether studies back them, and what Apple does. What rules a screen is still `DESIGN.md`.

## Decided (owner, 2026-12-28)
- **The pill is for the main action only.** Everything else (filters, tabs, secondary buttons) becomes a rectangle with round corners.
- **This change comes soon** (P-100). Until then the site and `DESIGN.md` stay as they are.
- Still open: the font of the texts and controls, and the exact corners.

## What was found
- **Google:** the pill became the default button of Material 3 in 2021. Its Expressive study (46 studies, more than 18,000 people) changed shape,
  color, size and motion together, so it says nothing about corners alone, and Google was testing its own system.
- **Apple:** rounded rectangles since 1981. It uses many pills, but advises them for the actions that stand out on dense desktop screens.
- **Independent studies:** a meta-analysis of 61 studies (2022) finds a small preference for curves (g = 0.39), about zero among experts in art and
  design. Other studies link round shapes to warmth and angular ones to competence. No study was found on "a round interface looks childish".
- **Corners alone do not decide it:** Linear and Apple use pills; Duolingo uses 8 to 16 px, Vercel 6 px.

What weighs on okin.club, as an opinion: first Fredoka in every text, then pills on almost every control. The Oki is the identity and stays.

## The directions compared
Seen on 2026-12-28 in pictures of the Forum and LIT demos, with the styles changed only in the browser.

| | What changes |
|---|---|
| A | nothing: Fredoka, pills everywhere |
| B | a neutral font in texts and controls, same shapes |
| C | B, and the pill only on the main button; 12 px on the other controls; cards and sections as today |

## The fonts
- The brand decided three, each with a role: **Unbounded** 800 for the brand and titles, **Fredoka** 500 and 600 for the interface and the names of the
  products, **Shantell Sans** 800 for the voice of the Oki. The site uses the first two; Shantell Sans never came in.
- None of the three is a neutral text font, so B and C change the role of Fredoka: the decision of the brand is updated with the site.
- `docs/architecture.md` allows at most two families. Swapping Fredoka for another keeps the rule; a third family needs an ADR.
- Tried in C, with the size of the Latin file for weights 400 to 700: Geist (29 KB), Onest (27 KB), Space Grotesk (22 KB), Figtree (20 KB).

## Not verified
- Part of the numbers was read only in search extracts, not on the page of the study.
- The license of each candidate, its accents in every weight, and the effect on the weight of the pages: before one is chosen.
- What other people think: ask "who is this site for?", not "do you like it?".

## Sources
<https://www.folklore.org/Round_Rects_Are_Everywhere.html> · <https://design.google/library/expressive-material-design-google-research> ·
<https://developer.apple.com/videos/play/wwdc2025/356/> · <https://pmc.ncbi.nlm.nih.gov/articles/PMC10091794> ·
<https://github.com/google/fonts/tree/main/ofl/fredoka> · <https://vercel.com/geist/materials>
