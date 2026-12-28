# Research: the color of each app, and what it stands for

Checked on 2026-12-28 · Read again by 2027-06-28 · Written in our own words; a quote is marked as one.

Why: the owner asked what each color of the family means, and is open to change or swap them (2026-12-28). What rules a screen is still `DESIGN.md`: this
file is the material behind the decision. The owner chose option 3 and reopened it the same day. **Decided: family 2, with LIT green** (owner, 2026-12-28): see "Reopened".

## What the sources say
1. **One main color per app helps people find it.** Google gave most of its apps the same four colors and went back in 2026 to one main color each: "an isolated dominant color
   helped people identify Google Workspace apps 20% faster". It gives no rule for which app gets which color. (Google Design)
2. **A color has no proven universal effect.** "There is little real research that proves a universal effect of a particular color on emotions"; use colors consistently and test. (NN/g)
3. **But people do link colors to ideas, in a similar way in many countries.** 4,598 people, 30 countries, similarity of .88. It is a link, and whether people also feel it is still open: the
   review leaves it open, and one lab study of 62 people did measure a small change of state (Wilms and Oberfeld). (Psychological Science 2020; the authors of the 2025 review, in Psychology Today)
4. **One color, one meaning, and never color alone.** Apple: "Avoid using the same color to mean different things". WCAG 1.4.1 asks for a second sign: a shape, a text.
5. **How strong and how light a color is counts as much as its hue.** (Wilms and Oberfeld, 2018, 62 people)

| Color | What people link to it (review of 132 studies, told by its authors) |
|---|---|
| Orange, yellow | joy, amusement, excitement: positive and full of energy |
| Green, blue, blue-green | relaxation, comfort, contentment; blue also sadness (21 of 40 studies, against 19 for calm) |
| Purple | the review sums it up as "empowering emotions": pride (5 of 20 studies), power (3), calm (3); but also sadness (6) and fear (3): the most divided one |
| Pink | love (11 of 16 studies), joy (10), pleasure |
| Red | strong, both ways: love and passion, anger |

So the reason of a color is a choice of the brand that has to fit the app. It is not a law, and no color makes an app sell.

## The five colors today, measured
Distance between two colors in OKLab × 100, a space made to follow the eye: the higher, the easier to tell apart. Color blindness simulated with Machado et al. (2009), the full form.

| | Closest pair, normal sight | Closest pair, the worst of the three color blindnesses |
|---|---|---|
| Today | LIT and Forum, 11.9 | Tracker and Creators, 3.7; LIT and Forum, 4.4 |
| Tuned tones | 24.5 | 12.3 |

Every color, today and tuned, has 4.5:1 or more with the dark ink and on the background.

## Options
| | Skills | LIT | Tracker | Forum | Creators |
|---|---|---|---|---|---|
| 1. Today | `#FF9A3D` | `#3D8BFF` | `#1FC28A` | `#7C5CFF` | `#FF4FA3` |
| 2. Tuned, same owners | `#F2900E` | `#1FB0F0` | `#23EF9A` | `#A653FF` | `#F91981` |
| 3. Tuned, LIT and Forum swap (recommended) | `#F2900E` | `#A653FF` | `#23EF9A` | `#1FB0F0` | `#F91981` |
| Why, in option 3 | the energy to learn | power and pride: going up a level | calm: everything kept | comfort: a good place to talk | love and joy: the audience |

- **For option 3:** each app has a reason of its own. LIT leaves the blue the owner is tired of, and does not take the orange of Skills.
- **Against it:** purple is the most divided color, and purple is also Twitch's; blue LIT has a reason too (comfort: "the game forgives"). It changes every place the two colors show: the landing, the demos,
  the drawings, the shared picture, and the brand kit.
- The tuned tones came from a search by numbers inside the same five hues. A softer green (`#2FDD94`, `#34D399`) was measured and refused: for one kind of color blindness it gets close to
  the blue of the Forum (7.7 and 5.4, against 12.3).

## Which purple
Four were drawn on LIT (`specs/015-lit-layout/pictures/phone-purples.jpg`). Light colors go with positive emotions in the review, so a lighter one was tried too.

| Purple | Closest color of the family, worst case | |
|---|---|---|
| A. `#A653FF` | Forum, 12.3 | **chosen** |
| B. `#B06BFF`, lighter | Forum, 7.2 | gets close to the blue of the Forum |
| C. `#C552FF`, toward magenta | Forum, 7.8 | also gets closer to Creators |
| D. `#8B66FF`, toward blue | Forum, 12.5 | as good by numbers, but it is almost the old purple of the Forum |

## Reopened (owner, 2026-12-28)
Two doubts: the dark text on the purple button reads badly, and no app should bring sadness (nostalgia at most, where it fits).
- **The text:** right. WCAG gives the dark text 5.0:1 and white 4.0:1, but APCA, a newer formula made to follow the eye, gives 38 to the dark and 72 to white. The pink of Creators has the same fault (40 and 69).
  The way out is a darker tone of the color on the button, with white text: `#9333EA` 5.4:1, `#D6106C` 5.1:1.
- **The sadness:** in the review, sadness is in 6 of 20 studies of purple and in 21 of 40 of blue; in the tables read of green and pink it is not among the main links.

| | Skills | LIT | Tracker | Forum | Creators |
|---|---|---|---|---|---|
| Family 1, purple with white text | `#F2900E` | `#A653FF` | `#23EF9A` | `#1FB0F0` | `#F91981` |
| Family 2, no purple (recommended) | `#EA8700` | `#3DD694` | `#3489DD` | `#FFE815` | `#EC22A1` |
| Why, in family 2 | the energy to learn | calm and growth, one day at a time | calm and memory: what you lived | joy: the talk | love and joy: the audience |

Family 2: closest pair 22.1 in normal sight, 11.9 in the worst color blindness. "Growth" for green is a choice of ours, not from the review. In it the yellow focus ring does not show on the Forum (a dark
one there, as on the orange), Vigor in LIT turns pink, and the blue button needs a darker tone with white text. Pictures: `family-buttons` and `phone-purple-or-green`, in `specs/015-lit-layout/pictures/`.

## Not verified
- The review was read in part (its abstract and the tables of blue, green, blue-green, purple and pink), with its authors' article for the rest; the 30-country study and Wilms and Oberfeld through their abstracts
  (they are not open); Labrecque and Milne (2012) and Bottomley and Doyle (2006) only through
  other people's summaries, so nothing here rests on them.
- The colors of competitors, on their official pages. What real people think of the options: ask "what does this app look like it is for?".
- The tones on a light background (the site is dark only, ADR 0003), and on real screens.

## Sources
<https://www.ebi.ac.uk/europepmc/webservices/rest/PMC12325498/fullTextXML> (the review, open access) · <https://design.google/library/google-ai-era-visual-identity> · <https://www.nngroup.com/articles/color-enhance-design/> · <https://developer.apple.com/design/human-interface-guidelines/color.md> ·
<https://www.psychologytoday.com/us/blog/color-psychology/202501/consistent-color-emotion-correspondences-across-128-years> ·
<https://www.psychologicalscience.org/journals/psychological-science/0956797620948810/> · <https://pubmed.ncbi.nlm.nih.gov/28612080/> · <https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html>
