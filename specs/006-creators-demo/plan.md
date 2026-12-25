# Plan 006: The Creators demo

- **Spec:** `specs/006-creators-demo/spec.md` (approved on 2026-12-22; "Changes after approval", 2026-12-25)
- **Branch:** `feat/006-creators-demo`, over `feat/005-forum-demo`
- **Before task 4:** the answers to the questions below, the owner's look at the playable page of Creators (`docs/handoff.md`), and the words of both languages in a `texts.md`, which
  this spec does not have yet. Tasks 1 to 3 are rules with no screen.
- **Files that will change:** `src/features/demos/creators/`, `tests/e2e/`, `docs/system/`.
- **Reused:** `DemoTabs`, `ActionButton`, `ProgressBar`, `RollingNumber`, `useReaction`, `video-board.tsx`, `stage-steps.tsx`.

Every task: the test first, seen failing for the right reason, then the least code that passes, then one commit. Files up to 300
lines, a function in `.tsx` up to 100. Staged by name.

## Questions for the owner: the look
Nothing below is decided. No screen is written before the answers. (R) is the recommendation.

1. **A room or a dashboard?** (a) Live is the studio, a drawn desk with the stream screen on it; Panel, Production and the page are plain cards. (R)
   (b) All four are parts of the room. (c) Cards everywhere. *Why (a):* the room is where the idea is, and numbers and lists read better on plain cards.
2. **How does the crowd vote?** (a) A rope pulled between the videos, with the counts beside it. (R) (b) Three bars that grow. *Why (a):* it is the
   moment people will remember. With three videos the rope needs a drawing test first; if it does not read well, (b).
3. **How is a video approved?** (a) A rubber stamp falls on the tape: "Approved" or "Not this time". (R) (b) Two plain buttons and the usual reaction.
   *Why (a):* it shows that the creator has the last word. They are still two buttons, for the keyboard and a screen reader.
4. **How does the live start?** (a) A clapperboard that closes, and the lamp says "LIVE · demo". (R) (b) A button and the badge. *Why (a):* one
   movement, once, and the badge stays as text.
5. **How are the videos in the queue drawn?** (a) Tapes with a drawn label, one drawing each. (R) (b) Rectangles like the previews of a video site.
   *Why (a):* it looks like no real platform, and the stamp has where to fall.
6. **How is Production shown?** (a) The four stages as columns on a computer and as steps on each card on a phone, as today, with a small icon of the
   format. (R) (b) One list for each format. *Why (a):* it reuses what exists, and the three pieces of one reaction show up together.
7. **What is on the landing?** (a) The desk with the queue of three tapes, before the live. (R) (b) The stream screen already live. *Why (a):* it is the
   state the demo starts with, as AC-16 asks.

## Files

| File | What it has |
|---|---|
| `creators-state.ts` | the pieces, their kind and stage, the idea bank, XP |
| `live-state.ts` | live or not, the queue, the votes, the video being reacted to, the campaign |
| `creator-page-state.ts` | the links, their clicks, on or off, the video sent |
| `creators-progress.ts` | the quests, the goal, the clicks in total: counted from the three above, never kept |
| `live-texts.ts`, `panel-texts.ts`, `page-texts.ts`, `creators-texts.ts` | the words, one file per screen |
| `creators-demo.tsx`, `creators-header.tsx` | the state, the header, the tabs, the line of AC-2 |
| `live-tab.tsx`, `stream-screen.tsx`, `live-queue.tsx`, `campaign-card.tsx` | Live |
| `panel-tab.tsx`, `followers-line.tsx`, `production-tab.tsx`, `page-tab.tsx`, `phone-page.tsx` | the other three |
| `use-vote-round.ts` | the climbing of the votes, and only that |

## Tasks

### Task 1: production (AC-6, AC-7)
- **Files:** `creators-state.ts` + test
- [ ] Kinds `video`, `cut`, `short`, `post` (change of 2026-12-25); one stage per press; publishing gives 50 XP once; a published one does not move
- [ ] Pulling an idea adds the next of the bank at the idea stage; with the bank empty the state does not change
- [ ] Commit: `feat(demos): the pieces of a creator, from the idea to published`

### Task 2: the live (AC-8 to AC-12)
- **Files:** `live-state.ts` + test
- [ ] Voting needs a live and a video that was not voted on; the same queue always gives the same counts and the same winner; no `Math.random`, no clock
- [ ] Reject takes the video out; approve puts it on the screen; finishing gives XP and adds a cut, a short and a post of it at the idea
  stage. Ending the live in the middle of a reaction ends the reaction without XP
- [ ] The campaign: accept once, decline once, never both
- [ ] Commit: `feat(demos): the live of a creator, its votes and its campaign`

### Task 3: the page and the totals (AC-4, AC-5, AC-13, AC-14)
- **Files:** `creator-page-state.ts`, `creators-progress.ts` + tests
- [ ] A click counts one; a hidden link takes no click; the total is the sum, hidden ones included: what was clicked was clicked
- [ ] The video "from you" enters the queue once. Each quest gives its XP once
- [ ] Commit: `feat(demos): the page of a creator, its clicks and the quests`

### Task 4: header, tabs and Live (AC-1, AC-2, AC-8, AC-11, AC-12)
- **Files:** `creators-demo.tsx`, `creators-header.tsx`, `live-tab.tsx`, `stream-screen.tsx`, `campaign-card.tsx`
- [ ] It opens on Live, the first tab (change of 2026-12-25)
- [ ] "LIVE · demo" and "Sponsored" are words, not only a color. A button that cannot act stays, with its reason as its description
- [ ] Rejecting and declining take a button away: the focus goes to the heading of the queue, and to the sentence of the campaign
- [ ] Commit: `feat(demos): the live of a creator, on the screen`

### Task 5: the vote (AC-9, AC-10)
- **Files:** `use-vote-round.ts`, `live-queue.tsx`
- [ ] In Anime the counts climb for at most 3 s; in Simple and Paused the last ones show at once. A change to Paused in the middle does the same
- [ ] A second press does not start a second round. Closing the demo or changing the tab stops the frames: the test looks for one still asked for
- [ ] The climbing counts are hidden from a screen reader; the `role="status"` says only the result
- [ ] Commit: `feat(demos): the audience votes on what the creator reacts to`

### Task 6: Production and Panel (AC-3 to AC-7)
- **Files:** `production-tab.tsx`, `video-board.tsx`, `panel-tab.tsx`, `followers-line.tsx`
- [ ] The line is an SVG with a text that says its start and its end; no `style` attribute, which the site's policy blocks
- [ ] Four platforms as plain names, one color, no logo
- [ ] Commits: `feat(demos): production of a creator, by format`, then `feat(demos): the panel of a creator`

### Task 7: the creator's page (AC-13, AC-14)
- **Files:** `page-tab.tsx`, `phone-page.tsx`
- [ ] The links are `<button>`, with no address anywhere. Each switch is `role="switch"` with the name of its link; the shop starts off
- [ ] Commit: `feat(demos): the page of a creator, with its links`

### Task 8: the landing and the browser tests (AC-15, AC-16, "What must not break")
- **Files:** `creators-showcase.tsx`; `tests/e2e/demos.spec.ts`, `demo-loops.spec.ts`, `reactions.spec.ts`, `reaction-controls.spec.ts`,
  `accessibility.spec.ts`, `weight.spec.ts`
- [ ] The picture draws the state the demo starts with. The whole story with the keyboard: go live, vote, approve, finish, see the pieces in
  Production, publish one, see the quest. `@every-browser`
- [ ] axe, 195 and 320 px and forced colors on each tab, live and not live, with the banner on
- [ ] The label of a button that leaves (P-086): decide its rule here, with the reject and the decline as the cases
- [ ] No fixed wait (P-058): the vote ends when the button says so
- [ ] Commits: `feat(demos): the landing shows the live of a creator`, then `test(e2e): every screen of the creators demo`

## Risks to look at
- **Size:** this is the largest of the five demos. The 60 KB count the effects too: measure after task 4 and after task 6.
- **Four tabs in Portuguese** ("Página do criador") at 320 px: the bar wraps, as in LIT; look at it before the texts are final.

## Final check (before opening the PR)
- [ ] The four checks, `pnpm lint:dead`, `pnpm lint:dup`, `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`
- [ ] Every criterion has a test (AC-1 to AC-16)
- [ ] Every screen looked at in Chromium, on a phone and on a computer, in both languages, in Anime and in Paused
- [ ] A new search for "Lua Arcade" and "Tinyloop Gear"; another name if one of them exists
- [ ] Reviewers: quality; front end and UX
- [ ] `docs/system/products.md`, `effects.md`; `specs/README.md`: "done"; `docs/pending.md`
