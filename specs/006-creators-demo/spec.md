# Spec 006: The Creators demo shows the whole idea

- **Size:** normal (demo logic and screens; no data, no login, no new package, no real money)
- **Status:** approved (owner, 2026-12-22: "ja pode lançar em paralelo pra começar a fazer", after answering the open
  questions). The choices marked "AI" wait for the owner's review on the preview.
- **Date:** 2026-12-22
- **System areas affected:** products, effects
- **Branch:** `feat/006-creators-demo`
- **Depends on:** spec 004, for the shared demo tab bar in `src/features/demos/` (ARIA tabs, arrow keys). This spec
  uses it and does not specify it.

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
Today the Creators demo moves three videos through four stages (spec 002). The owner's idea is bigger (2026-12-22):
besides the creator's page, the audience takes part during a live (sends a video for the creator to react to, votes on
it, the creator approves or not), the creator receives paid campaigns, and live and recorded work live in one place.
This round shows that idea, all simulated, as the prototype (canvas v4) began to, so a visitor understands Creators in
a minute (P-048).

## Out of scope
- Anything real: no account, platform connection, video, upload, chat, payment or campaign. Nothing typed is a link.
- Viewers' side of the app (a page where a viewer sends a video): only hinted at on the creator page (AC-14).
- Creators' product page at `okin.club/creators`, the bar with the five apps, an app reacting to another (P-048).
- The LIT and Forum demos (specs 004, 005) and the tab bar itself (spec 004).

## Acceptance criteria (testable)
**Shape**
- **AC-1:** The demo has four screens in the spec 004 tab bar: Panel, Live, Production, Creator page (pt-BR: Painel,
  Ao vivo, Produção, Página do criador). It opens on Panel. The header shows the sample creator, level and XP bar.
- **AC-2:** Every invented name (creator, viewers, brand) is fictional, and the demo says so in one line under the
  screens: "Sample creator, viewers and brand. Nothing here is real or saved." No platform logo or brand color.

**Panel**
- **AC-3:** Three metrics (followers, link clicks, average live viewers), a 30-day follower line drawn in SVG with a text
  alternative that says start and end, and four platforms as plain text names, each with a bar in the app's color.
- **AC-4:** "Link clicks" is the sum of the clicks on the creator page (AC-13), and changes when they do.
- **AC-5:** "This week": a monthly follower goal with its bar and up to three quests that move only through actions in
  the demo (end a live, publish a clip, react to a viewer's video). A finished quest gives its XP once.

**Production**
- **AC-6 (unit):** Items are of kind `video` or `clip` and go idea → recording → editing → published, one step per
  press. Publishing gives 50 XP once; a published item cannot move.
- **AC-7:** "Pull an idea" adds the next item of the idea bank at the idea stage. When the bank is empty the button
  stays, says so, and does nothing (`aria-disabled`, so the focus is not lost).

**Live (the owner's vision)**
- **AC-8:** "Go live" turns the badge into "LIVE · demo" (pt-BR "AO VIVO · demo") and shows a drawn stream screen with
  a fixed "simulated viewers" count. "End live" turns it off and moves the lives quest. Nothing ticks by itself.
- **AC-9:** A queue shows three videos "sent by viewers": title, invented handle, a drawn picture. While live,
  "Open the vote" runs one round: in Anime the counts climb for at most 3 s, then stop; in Simple and Paused the final
  counts show at once. A screen reader hears only the final result. Closing the demo mid-round stops it.
- **AC-10 (unit):** The votes are a fixed script, not random: the same queue always gives the same counts and the same
  most-voted video. Each video can be voted on once.
- **AC-11:** The creator approves or rejects the most-voted video. Rejected: it leaves the queue with an `undo`
  reaction. Approved: the stream screen shows "Reacting to: <title>" until "Finish reaction", which gives XP, moves the
  quest and adds a clip of that reaction to Production at the idea stage.
- **AC-12:** A campaign offer from a fictional brand says what it asks (its banner on the stream for 10 minutes and a
  link on the creator page for 7 days) and an example payment, labelled "example". Accept: the stream screen shows the
  banner marked "Sponsored" and the creator page gains the brand's link, marked "Sponsored". Decline: the offer leaves
  with an `undo` reaction and the screen says there are no more offers in this sample.

**Creator page**
- **AC-13:** A phone frame shows the creator's page: picture (a letter), name, one line, and the links that are on. Each
  link is a button that counts one click and goes nowhere. Beside it, the list of links with click counts and a switch
  (`role="switch"`) that shows or hides each; the shop link starts hidden.
- **AC-14:** The phone page has "Send a video to the live". Pressing it adds one fixed sample video "from you" to the
  Live queue, once. No field, no link, no file.

**Every action**
- **AC-15:** Every action above has its reaction and a `role="status"` sentence in both languages, as the table "The
  three modes" in `docs/system/effects.md` says, the negative ones included (reject, decline, hide).
- **AC-16:** The showcase on the landing draws the same data the demo starts with (`docs/system/products.md`).

**What must not break:** spec 002 AC-7 to AC-9, AC-13, AC-14, AC-17 to AC-21, AC-23, AC-25 and AC-27, and spec 003
AC-1 to AC-3: keyboard and visible focus, 44 px buttons, no sideways scroll at 320 px, axe with no violation
(`tests/e2e/accessibility.spec.ts`), no storage and no request to another origin (`demo-privacy.spec.ts`,
`outside-requests.spec.ts`), the security policy without `'unsafe-inline'` and no `style` attribute in the server HTML
(`security-headers.spec.ts`), and our JavaScript at most 15 KB on arrival and 60 KB for this demo with the effects
(`weight.spec.ts`). The e2e texts of Creators in `demos.spec.ts`, `demo-loops.spec.ts`, `reactions.spec.ts` and
`weight.spec.ts` change with the new screens; the checks stay.

## Data and privacy
- **Personal data involved:** none. The demo keeps nothing; closing starts over. No field takes text.
- **Third parties:** none. Pictures of the sent videos are drawn (SVG) or this site's own files, never a thumbnail or
  embed from another origin. Platform names appear as plain words.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (a client-only demo: no input field, route, action, variable, package or
request; the "payment" is a sample number that nothing processes).

## Errors and edge cases
- Vote with the queue empty, or not live: the button stays and says why (live first; no videos left).
- Mode changed to Paused mid-round: the final counts show at once. Double press on "Open the vote": one round.
- Campaign accepted, then the brand's link hidden on the creator page: allowed; the banner stays on the stream.
- All quests done: they stay crossed out with "Done". Level up: the `unlock` reaction.
- Narrow screen (320 px): the stream screen and the phone frame stack and shrink; no sideways scroll.

## Decisions
- **Sample amounts and a shop link are fine (owner).** The owner does not worry about Vercel Hobby (move to Pro planned);
  the amounts are an example inside a demo, not a price of Okin. One line here, no ADR change.
- **The creator approves; there is no separate moderator role (AI).** "Admin authorizes" becomes the creator's choice;
  moderators belong to the real app (pending row).
- **Votes run only when the person asks, and for at most 3 s (AI).** No timer starts alone, so WCAG 2.2.2 needs no pause
  control, and Simple and Paused show the result at once.
- **The live does not play anything (AI).** No real video; a drawn screen and the title. The reaction ends by a press.
- **Quests move only through demo actions (AI)**, not "+1" buttons as in the prototype, so they tell a story.
- **Platforms without their colors (AI).** The prototype gave each platform a color close to its brand; all bars use the
  app's color, so no real identity is imitated.
- **Names (AI).** The creator stays "Lua Arcade" (prototype); the brand is "Tinyloop Gear", a headset maker, a harmless
  product for a 13+ audience. A web search on 2026-12-22 found no channel or brand with either name; the implementer
  searches again before the PR and renames if one appears. Viewer handles are short invented words.
- **Example payment in the page's language (AI):** "$40" in English, "R$ 200" in Portuguese, with `Intl.NumberFormat`.
- **Files (AI).** One file per screen and pure state modules (`live-state.ts`, `creator-page-state.ts`, the current
  `creators-state.ts`), within the 300-line and 100-line limits; texts split per screen if `creators-texts.ts` grows past them.

## Changes after approval
They follow `docs/briefs/creators.md`, which has the owner's words of 2026-12-22 (2026-12-25, in automatic mode; `decisions.md`, D-01 to D-03).
- **AC-1:** the demo opens on Live, the first tab; then Panel, Production and Creator page.
- **AC-6:** the kinds are `video`, `cut`, `short` and `post`, not `video` and `clip`.
- **AC-5, AC-11:** finishing a reaction adds a cut, a short and a post of it to Production, at the idea stage, instead of one clip; the quest
  "publish a clip" is "publish a piece".

## Open questions
None. Asked on 2026-12-22 and not answered, so the AI's recommendation stands until the preview (the order of the screens
changed on 2026-12-25, above): the creator is "Lua Arcade" and the brand "Tinyloop Gear".
