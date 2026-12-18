# Product: okin.club

> One page only: what the product solves, for whom and how far the MVP goes. Fill it in with your own
> words and update it when a decision changes the course. Whatever is between `< >` is to be replaced.
> Items F0.1 and F0.2 of the [trail](trail.md): they are done when the sections Problem, Who it is for,
> Proposal, MVP and Out of the MVP are filled in.

## Problem
<!-- Which pain exists today, for whom, and how people get by without the product. 2 to 4 sentences. -->
People who meet Okin through the owner's content (Discord, GitHub, X) or through one of its apps have
no single place to understand what Okin is, find the other projects and follow what is new and what
comes next: today they follow profiles and links one by one, and only see the piece they ran into. Beyond that, the owner sees many complaints
about gamified apps that push engagement at any cost (fear of losing a streak, guilt notifications,
paid random rewards) and give no way to turn off what does harm. *Premise to confirm in F0.11*, with
the three most common complaints in competitors' reviews.

## Who it is for
<!-- Who uses it (and who does not). Minimum age, if any: the decision lives in the F0.5 ADR. -->
- **Everyone is welcome:** a general message, with no niche on purpose (owner, 2026-12-18). Mainly
  people who want to "gamify their life" and get more done.
- **Who arrives today:** people who come from the owner's content, and people who found one Okin
  product and want to see the rest.
- **Over time:** each product brings its own audience (e.g. teenagers who like games, families,
  companies and their teams). Each product's own F0.1 says who it is for and the rules that audience
  brings (minors: F0.5; health data: F0.6; companies: a data processing contract).
- **Not for, for now:** companies that want to hire Okin (there is no offer yet).
- **Minimum age:** the landing collects no data, so it has none. The waitlist form and every product
  follow the F0.5 ADR.

## Proposal
<!-- In one sentence: what the product does to solve the problem. Then, what it does differently from
the alternatives that already exist. -->
okin.club is the front door of the Okin ecosystem: it explains the idea (gamification in everything,
under the person's control), shows every available app, the roadmap and the news, and leads to each
product's landing, on the home page of that product's subdomain (e.g. `skills.okin.club`).

- Every product shows the person's own data of that product and a "see everything on Okin" link, so
  people discover the rest of the ecosystem without being pushed to use every app.
- Later, after login, the person sees everything they have in the ecosystem in one place: the hub, on
  `app.okin.club` (P-003). okin.club itself stays public, with no login.
- Every address is short and clean (GitHub style): no tokens or noise in a URL anyone may share.

**What it does differently:** gamification without abuse, set by each person (owner, 2026-12-18):
- **Pause:** everything game-like disappears and stops counting.
- **Hide:** the screens no longer show it, but progress keeps counting, so it is all there if the
  person turns it back on.
- **Ranking apart:** the person can leave any ranking on its own; leaving removes them from what other
  people see.
- Minors get the most protective settings by default (knowledge base A19).

## MVP
<!-- MVP = the smallest version that already solves the problem. List the features; each one becomes a
spec in `specs/` (trail item F4.1). -->
- <feature 1>
- <feature 2>

## Out of the MVP
<!-- What is left for later, on purpose. Writing it here keeps "just one more thing" from coming in. -->
- <to fill in>

## How to know it worked
<!-- 2 or 3 simple signals (e.g. "10 people used it for a week and came back"). No invasive metric:
whatever is measured shows up in `docs/privacy.md` (trail item F7.1). -->
- <to fill in>

## Risks
<!-- What can go wrong and what you do if it happens (e.g. cost, abuse, personal data, deadline). -->
| Risk | What to do |
|---|---|
| A general message, with no niche, can speak to nobody (owner's decision, 2026-12-18, after the warning) | The landing leads with the common promise (gamify your life, without abuse) and each product card says who that product is for; review after F0.11 (competitors) and F5.14 (test with people) |
| Hidden mechanics keep recording progress, and the person may not expect it | Say it plainly in the settings and in `docs/privacy.md`; whoever wants nothing counted uses "Pause"; each product's spec follows A19 |

## Decisions
<!-- Links to the ADRs that changed the product. The ADR keeps the why; here only the link. -->
- [0001 — Visibility and license](adr/0001-visibility-and-license.md)
