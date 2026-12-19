# 0004 Minimum age and ECA Digital: okin.club is for people aged 13 and over, with no age data collected

- Status: accepted
- Date: 2026-12-19
- Related spec: none (trail item F0.5)
- Supersedes: none
- Review on: before the waitlist spec (MVP step 3), before any account or login on okin.club, and
  before 2027-03-17 (end of the ANPD adaptation period)

## Context and problem
Who may use okin.club, and what does Brazilian law ask of it about children and teenagers? The site is
a public showcase of a gamified ecosystem ("everyone is welcome", `docs/product.md`), so teenagers will
likely reach it. The ECA Digital (Law 15,211/2025, in force since 2026-03-17) covers every digital
product "directed to children and teenagers or likely to be accessed by them" (art. 1), and the LGPD
(art. 14) sets rules for their data. Today the site collects no data; the first data is the waitlist
email (MVP step 3).

This ADR covers okin.club only: the public site and its waitlist. Every other Okin product decides its
own minimum age in its own F0.5 (root rule 6: a decision for several products goes in a root ADR).

## Decision drivers
- Collect the minimum (LGPD art. 6, III); age data is personal data, and data used to check age may
  serve only that purpose (ECA Digital art. 13).
- Age assurance proportional to the risk of the service (Decree 12,880/2026 art. 24; ANPD age
  assurance guide, December 2026).
- Keep the "everyone is welcome" message without pretending a "18+" footer removes the law: likely
  access is judged by the product, not by a notice.
- A solo owner: rules simple enough to follow and to test.

## Options considered
- A. All ages, with the most protective settings by default.
- B. 13 and over, with the most protective settings by default for ages 13 to 17.
- C. 18 and over only.

## Decision
Chosen option: "B. 13 and over", because it keeps the site open to the teenagers it will attract while
staying out of the parental consent that the LGPD requires for children under 12 (art. 14 §1), and the
risk of the site (public pages, no account, no content between users) is low enough that no age check
is needed.

What it means for okin.club:
1. **Public pages:** no age gate and no age question. They collect no personal data.
2. **Waitlist (MVP step 3):** a visible line "for people aged 13 and over"; **no birth date or age
   field**; only the email, with double opt-in; the email used only for the waitlist and its
   invitations; one-click unsubscribe and deletion. If anyone says they are under 13, their data is
   deleted (under 12, LGPD art. 14 §3 allows collection without consent only to contact a parent, once
   and without storing it).
3. **Most protective by default** (ECA Digital art. 7) for anything the site adds later: no profiling
   for advertising (arts. 22 and 26), no loot boxes (art. 20), no interface that pushes compulsive use
   or hides privacy controls (art. 8; Decree art. 10, III), notifications and rewards for time of use
   off by default (art. 17).
4. **Ads:** showing ads (P-006 keeps only the `ads.txt` authorization) needs its own decision with a
   privacy review; never personalized ads for an audience that may include teenagers.

### Rejected alternatives (don't reopen without a new fact)
- A. All ages: a child under 12 on the waitlist would need specific parental consent and "reasonable
  efforts" to confirm it came from the parent (LGPD art. 14 §1 and §5); too much for a waitlist. A
  product made for children (e.g. a task app for kids with parent approval) decides that in its own
  ADR.
- C. 18 and over: it contradicts the audience in `docs/product.md` and does not remove the ECA Digital,
  which follows likely access; checking "18+" for real would mean an age check the site does not need.

### Consequences
- Good, because the site collects no age data at all, and the waitlist stays at one field.
- Good, because the protective defaults match the product's own promise (pause, hide, ranking apart).
- Bad, because "13 and over" without a check relies on honesty; accepted because the service is low
  risk (no account, no content between users) and the ANPD guide accepts self-declaration as an
  initial step for low-risk services. A child who joins anyway gets nothing but invitation emails.
- Trail item F3.8 (age rules applied) becomes: the waitlist form shows the line, has no age field, and
  a test proves it; deletion on request works.
- When to revisit: okin.club gains accounts, a profile, comments or anything shared between users
  (it may then count as a social network, art. 2, III, where self-declaration is barred and accounts
  up to 16 must be linked to a guardian, art. 24 and Decree art. 19, II); ads are switched on; a lawyer
  or the ANPD says otherwise.

### Inputs for the other Okin products (not decided here)
- **Okin ID (P-003, P-010):** with one login for every product, age and any parent–child link should
  live in the central account, so a person does not have one age per product and a parent controls
  everything in one place. Age data may serve only age assurance (art. 13).
- **Forum:** it may count as a social network (art. 2, III). Then accounts aged 13 to 15 need a
  guardian link and a real age check (no self-declaration). Needs a lawyer before the forum opens
  accounts.
- **Gamified products (tracker, idle game):** streaks, XP rewards and reminders for minors off by
  default (art. 17 limits "rewards for time of use" and notifications); no loot boxes; a safety impact
  assessment for products likely to be accessed (Decree art. 47).
- **A product for children under 12:** specific consent of one parent, with reasonable efforts to
  confirm it (LGPD art. 14 §1 and §5); parental supervision tools (ECA Digital arts. 17 and 18); app
  download consent through the store (art. 12 §2).

### Confirmation
- The waitlist spec cites this ADR; its tests check the "13 and over" line and the absence of an age
  or birth date field.
- `docs/privacy.md`, section "Children and teenagers", states this decision.

## Sources
Read on 2026-12-19 (research for F0.5; not legal advice). Some quotes came through a summarizing tool:
check the exact wording before citing them elsewhere.

| Source | Articles | URL |
|---|---|---|
| Law 15,211/2025 (ECA Digital) | 1, 2, 7, 8, 9, 12, 13, 17, 18, 20, 21, 22, 24, 26, 35, 41-A | https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm |
| Decree 12,880/2026 | 2, 10, 15–20, 22–24, 47, 49 | https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/decreto/D12880.htm |
| LGPD (Law 13,709/2018) | 14 | https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm |
| ANPD/MJSP/Secom FAQ on the ECA Digital (2026-07-30) | — | https://www.gov.br/mj/pt-br/assuntos/sua-protecao/sedigi/eca-digital/perguntas_respostas_eca_digital_30072026.pdf |
| ANPD guide on age assurance (December 2026; read in part) | — | https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf |
| Secom news: guide published, adaptation until 2027-03-17 | — | https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/12/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem |

Not verified: the official text of Portaria MJSP 1,048/2025 (age rating) and whether it covers a plain
website; the exact risk criteria of the ANPD guide; whether a forum counts as a social network and
whether streaks or XP count as "rewards for time of use". These stay open in `docs/pending.md`.
