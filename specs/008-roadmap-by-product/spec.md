# Spec 008: The roadmap by product

- **Size:** normal (a public file with a new state, and a page read another way; no data, no login, no new package)
- **Status:** draft (the owner asked for it on 2026-12-22: "separar por produto"; waits for the look and the texts)
- **Date:** 2026-12-22
- **System areas affected:** roadmap, site
- **Branch:** `feat/008-roadmap-by-product`
- **Depends on:** nothing. 007 is kept for the LIT minigames.

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md` (its sections are pasted when the look is approved)

## Objective
Today `/roadmap` groups everything by state: doing, planned, done. Whoever cares about one app has to read three lists to
find it. The page becomes one trail per product: what is already there, what is being made, what comes later and what is
only an idea, so a person sees in a moment where their app is.

## Out of scope
- Dates, percentages, votes ("I want this", P-048), comments, accounts, notices by email.
- A page of its own for each product (`okin.club/<product>`, P-048): a later spec. Each trail gains a link to it on that day.
- The landing's roadmap section: it keeps showing only what is being done now.
- The private prototype's code: it proves the look and is thrown away.

## Acceptance criteria (testable)
- **AC-1:** `/roadmap` and `/pt/roadmap` show one section per product, in the order of `content/products.json`, and "Okin" (what
  belongs to no single app) last. Each has its name, its sentence, its Oki in costume and, except Okin, a link to its demo.
- **AC-2 (unit):** Inside a section the steps come in this order: done, doing, planned, idea. Two steps with the same state keep
  the order of the file.
- **AC-3 (unit):** `content/roadmap.json` accepts a fourth state, `idea`. An unknown field, a date included, still fails the build.
- **AC-4 (unit):** Every product has at least one step; a product without one fails the build, so no app is left out in silence.
- **AC-5:** Each step says its state in text, not only by color or drawing, and its title and longer text are both in the HTML that
  arrives: the whole page can be read with JavaScript off, by a screen reader and by a search engine.
- **AC-6 (component):** The row of Okis at the top links to each section (`/roadmap#lit`). Opening such an address lands on the
  right section with its title in view.
- **AC-7:** Choosing a step takes the Oki there. In Anime it hops from stone to stone in at most 350 ms each; in Simple and
  Paused it is simply there. With JavaScript off it stands on the last step done or being done.
- **AC-8:** At 320 px and at 200% zoom on a 390 px phone the trail runs down the page, every step with its text beside it, with no
  sideways scroll. Every target is at least 44 px. Text over a landscape keeps 4.5:1 where it is darkest and lightest.
- **AC-9:** The page obeys the limits of `docs/architecture.md` ("Performance"); its landscapes are inline drawings, with no image
  request, and the weight test covers `/roadmap` with its own number.
- **AC-10 (unit):** The ideas of the landing and those of the roadmap come from one file: an idea is never written twice.

**What must not break:** the sitemap, the shared-link picture and the two languages (`search.spec.ts`); the security policy (no
`style` attribute in the HTML: colors come from `data-app`, positions from classes); axe on both addresses.

## Data and privacy
No personal data. The page stores nothing and asks nothing. `docs/privacy.md` does not change.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (a static page from a file in this repository, with no input). The file is public:
it never names an open flaw or a detail of a defense, as `docs/system/roadmap.md` already says.

## Errors and edge cases
- A product with one step: the trail is one stone, with no path.
- A long Portuguese title: it wraps under its stone and never pushes the next one.
- An address with an unknown name (`/roadmap#abc`): the page opens at the top.
- Printing, or the system's forced colors: states and texts remain, the landscape may go.

## Decisions
- **By product, not by state (owner).**
- **A trail, not a board of cards (AI).** A trail shows order without promising a date, and it is how games show a journey. The
  owner judges it on the private prototype.
- **`idea` is a state (AI),** and the landing's "Ideas on the way" reads the same file (AC-10). The other choice, two lists, would
  let the same idea say two things.
- **The texts already live stay as they are; new steps are drafts (AI)** until the owner approves them one by one: each is a public
  statement about what an app will do.
- **"Later" and "Idea" say it is not promised (AI).** The lead keeps "there is no date here on purpose".

- **Three depths, one source (AI, waits for the owner).** At a glance: the trail on `/roadmap`. Up close: each product's own page
  (`okin.club/skills`, P-048), with the pieces of the version being made and a few lines a week. In depth: the conversation, on
  Discord now and on the Forum when it opens. Nobody needs to follow the owner's posts to know what is happening: the weekly post
  and the lines on the page come from the same journal. This spec builds only the first depth.
- **The vote "Where do you study?" is not in this spec:** it is one tap on the landing, with no email (owner, 2026-12-23), and it needs a
  place on a server to keep the numbers, so it is a "large" spec of its own. The email list is the waitlist (P-005, MVP step 3).

## Open questions
1. The look: does the trail stay?
2. The new steps, in Portuguese (English follows when they are approved). Which go in, which come out?

| Product | Later | Idea |
|---|---|---|
| Skills | Voltar de onde parou · Árvore de habilidades | Mapa de estudos público (P-009) |
| LIT | Tranquilo ou Desafio · Energia e minijogos | Guildas |
| Tracker | Diário e episódios · Seu ano em revista | Um canto só para jogos |
| Forum | Comunidades · Missões da comunidade | Conquistas por ajudar |
| Creators | O público dentro da live · Sua página | Campanhas num lugar só |
| Okin | Lista de espera · Uma conta para tudo | Perfil Okin |

3. The landing's other ideas (Okin Walk, focus room, seasons, desk Oki) belong to Okin as a whole: do they all go on its trail, or
   only the profile?
