# Plan 005: The Forum demo

- **Spec:** `specs/005-forum-demo/spec.md` (approved on 2026-12-22; "Changes after approval", 2026-12-25)
- **Branch:** `feat/005-forum-demo-screens`, from `main` with spec 014 (the plan was written on `feat/005-forum-demo`)
- **Before task 3:** the answers to the questions below and the owner's look at the playable page of the Forum (`docs/handoff.md`). Tasks 1 and 2 are rules with no screen and
  do not wait for it.
- **Files that will change:** `src/features/demos/forum/`, `tests/e2e/`, `docs/system/`. Nothing new in `src/lib/` or `src/components/`.
- **Reused:** `ChoiceButtons`, `ActionButton`, `ProgressBar`, `RollingNumber`, `useReaction`, `vote-arrow.tsx`, the helpers `checkFit` and
  `checkAxe` of `accessibility.spec.ts`. **Not used:** `DemoTabs` (the Forum has screens with Back).

Every task: the test first, seen failing for the right reason, then the least code that passes, then one commit. Files up to 300
lines, a function in `.tsx` up to 100. Staged by name.

## Questions for the owner: the look
All six are answered: the screens can start. (R) was the recommendation.

1. **How is a post drawn in the feed?** (a) A card for each one, with the votes on the left. (R) (b) One line for each, like a mailing list: more posts
   on a phone, but it looks like any old forum. *Why (a):* the title, the tag and "Waiting for a reply" need room to be read by a teenager on a phone.
   **Answer (owner, 2026-12-25): (a).** Seen in a picture of both on a phone: fewer posts, but more context.
2. **How does the mission appear?** (a) A hive: each reply that helped lights a cell, 46 of 50 already lit. (R) (b) A bar, as in the other demos.
   *Why (a):* it is what the brief describes, and it says "this belongs to everyone" without a text. The number stays beside it.
   **Answer (owner, 2026-12-25): (a).** Seen in a picture of both, at 46, 47 and 50.
3. **How do the points appear?** (a) A small purse with 5 coins, and one leaves on a down vote. (R) (b) "Your points: 5", only text. *Why (a):* the
   cost is seen before it is read. The number stays for a screen reader.
   **Answer (owner, 2026-12-25): (a).** Seen in a picture of both, with 5, 4 and 0 points. **3 coins since 2026-12-27 (owner):** AC-5b in `spec.md`.
4. **How much of the "lit square at night" enters?** (a) A drawn strip on top of the feed, with the Oki and its speech bubble, and plain cards below.
   (R) (b) The square as the background of the whole demo. (c) None. *Why (a):* it gives the place a face and never sits behind text.
   **Answer (owner, 2026-12-25): (a).** Seen in a picture of the three on a phone. The strip leaves with the scroll.
5. **Where is a new topic written?** (a) A full page on a phone; on a computer, the sheet in the middle with the live card beside it. (R) (b) A full
   page with one column everywhere, and no live card. *Why (a):* it is the version made after the side panel felt broken..
   **Answer (owner, 2026-12-25): (a), refined:** the choices live inside the field, as on Reddit, and not in a column of their own; the system
   is smart about it, like an @ in a chat that opens a list. Drawn again on 2026-12-26 (community as a menu on top of the sheet, `#` in the title opens the tags,
   the live card beside it); the owner's ok on 2026-12-26,
   with an @ that lists made-up people too: AC-10, AC-20 and AC-21 in `spec.md`, "Changes after approval".
6. **On a computer, where is the community?** (a) A column on the right of the feed. (R) (b) On top, closed, as on a phone. *Why (a):* AC-6 already says it,
   and the hive is seen without a click.
   **Answer (owner, 2026-12-26): (a).** Seen in a picture of both on a computer.

## Files

| File | What it has |
|---|---|
| `forum-posts.ts` | the sample posts and replies, newest first: ids, community, tag, author, votes. No words, and no age: it is only shown |
| `reply-votes.ts` | the rules of the demo of today, renamed from `forum-state.ts`; it leaves in task 3 |
| `forum-state.ts` | posts, replies, votes, points, marks, mission: pure functions |
| `forum-feed.ts` | filter and order: pure functions |
| `../written-text.ts` (shared with LIT since 2027-01-01; the limits are in `forum-state.ts`) | trimming, blank lines, the cut by whole graphemes |
| `forum-texts.ts`, `forum-post-texts.ts` | the words of the screens; the words of the sample posts |
| `forum-demo.tsx` | the state, which screen is open, and where the focus goes |
| `feed-screen.tsx`, `post-card.tsx`, `vote-control.tsx` | the feed |
| `post-screen.tsx`, `reply-card.tsx`, `reply-form.tsx` | a post and its replies |
| `topic-form.tsx`, `written-field.tsx` | a new topic; the field both forms use |
| `forum-square.tsx`, `coin-purse.tsx` | the drawing on top, with the Oki and the notice; the points as coins |
| `community-panel.tsx` | description, mission, rules |

## Tasks

### Task 1: what the person writes (AC-12, AC-14)
- **Files:** `written-text.ts` + test (Node)
- [x] Tests: spaces only is empty; both ends trimmed; runs of blank lines become one; exactly at the limit stays whole; one over is cut; an
  emoji made of several (a family, a flag, a skin tone) and an accent written as two characters are never split at the cut
- [x] `cleanText(typed, limit)` with `Intl.Segmenter`; `TITLE_MAX = 80`, `BODY_MAX = 500`, `REPLY_MAX = 300`, in UTF-16 units
- [x] Commit: `feat(demos): what a person writes in the forum, cut without breaking an emoji`

### Task 2: the rules (AC-3, AC-4, AC-5, AC-5b, AC-8, AC-9, AC-10, AC-11)
- **Files:** `forum-posts.ts`, `forum-state.ts`, `forum-feed.ts` + tests
- [x] Order: most voted, ties to the newest; newest; waiting for a reply only has posts with none, newest first
- [x] Vote: up, down, moved, taken back. 5 points (3 since 2026-12-27); a down vote costs 1 and gives it back when undone or turned into an up vote; with 0
  points a down vote changes nothing, and moving an up vote to down is refused too. None on the person's own posts
- [x] "This helped": adds 1 to the mission and takes it back; none on the person's own replies; 49 to 50 is reported as reached, 50 to 51 is not
- [x] New topic and reply: refused when empty after `cleanText`; the reply goes last and its post leaves "waiting for a reply"
- [x] Ids of new items come from the size of the list, never from the clock or from chance
- [x] Commit: `feat(demos): the rules of the forum, its votes, points and mission`

### Task 3: the feed (AC-1, AC-2, AC-3, AC-5, AC-5b, AC-16, AC-17, AC-18)
- **Files:** `feed-screen.tsx`, `post-card.tsx`, `vote-control.tsx`, `forum-square.tsx`, `coin-purse.tsx`, `forum-texts.ts`, `forum-post-texts.ts`, `forum-demo.tsx`,
  `forum-showcase.tsx`, `vote-arrow.tsx` + tests; `tests/e2e/` where it names the old replies
- **Leaves:** `reply-votes.ts` and its test, and the `reply-card.tsx` of today (task 4 writes a new one). The branch is merged whole, so `main` never sees the steps
  between two tasks
- [x] It opens on All, "Most voted" (change of 2026-12-25)
- [x] Two groups of `ChoiceButtons`, each with a name; an empty list says "Nothing here yet." The offer to start a topic comes in task 5, with its form: no
  button that does nothing
- [x] A card: votes on the left (in a row on top below 19rem), then community, author and age, the title (`h3`), the body, the tag, the number of replies. The title
  is only text until task 4
- [x] `VoteControl`: a `div` with up, score, down; the reaction is drawn around the `div`. The score has a text name; the down button with no points is
  `aria-disabled` and its reason is its description, not only a color
- [x] Reactions as today: up `complete`, down `save`, taken back `undo`, the gain is the change of the score. Sentences from `texts.md`; an up vote that takes the place
  of a down vote also says "1 point back"
- [x] The purse: every coin drawn (3 since 2026-12-27), the spent ones empty, hidden from a screen reader; beside it the text of the points, which at 0 is the reason of the down button
- [x] The square: one wide drawing (`viewBox` 1440 x 260, `xMidYMax slice`), so a phone sees its middle and a computer sees all of it. Night, houses, trees, lamps on a
  cord, the bandstand in the middle, only in the tones of the app. The Oki of the Forum in front, on the left, and the example notice (AC-17) in a
  solid speech bubble. It carries the `product-light`, leaves with the scroll, and nothing in it moves
- [x] A vote never reorders the list under the finger: the ids are taken when the person chooses an order or a community
- [x] The picture on the landing: the first three posts of the order it opens on, from the same data, still, with no field and no control (AC-18)
- [x] The weight of the demo and of the HTML of the landing, measured and written in the commit
- [x] Commit: `feat(demos): the feed of the forum, by community and by order`

### Task 4: a post and its replies (AC-7, AC-8, AC-9)
- **Files:** `post-screen.tsx`, `reply-card.tsx`, `forum-demo.tsx`
- [ ] The title of a card becomes a button that opens the post
- [ ] Opening takes the focus to the heading of the post; Back to the title it came from, with the same community and order
- [ ] "This helped" outlines the reply and says it in text; the 50th fires `unlock`, once per crossing
- [ ] Commit: `feat(demos): a post of the forum, its replies and what helped`

### Task 5: writing (AC-10 to AC-15, AC-20, AC-21)
- **Files:** `written-field.tsx`, `reply-form.tsx`, `topic-form.tsx`
- [ ] Visible label, limit in the description, `spellCheck={false}`, `autoComplete="off"`, `dir="auto"` on what was written; `aria-invalid` and
  the reason when refused, focus kept
- [ ] The four texts of AC-13 appear letter by letter and create no element: the test counts `b`, `img` and `a` in the card
- [ ] "Start a topic" on the feed and in the empty list; a post of the person's own has a score and no vote buttons
- [ ] Enter twice posts once. The examples fill the field and do not post
- [ ] Esc in a form or on a post goes back to the feed and keeps the draft; on the feed it closes the demo (change of 2026-12-25)
- [ ] Commits: `feat(demos): replies you write in the forum`, then `feat(demos): a topic of your own in the forum`

### Task 6: the community (AC-6, AC-9)
- **Files:** `community-panel.tsx`, `feed-screen.tsx`
- [ ] A column from 1024 px, a closed `<details>` below that. One copy in the page, not two hidden in turns: a screen reader and the ids need one
- [ ] The number of the mission in text; the drawing of it is hidden from a screen reader
- [ ] Commit: `feat(demos): the community of the forum, its mission and its rules`

### Task 7: the landing and starting over (AC-18, AC-19, AC-22)
- **Files:** `forum-showcase.tsx`, tests
- [ ] The still picture is done in task 3; here it moves (AC-22), and is still again in Paused and with reduced motion
- [ ] The HTML of the landing stays under its 70 KB (P-099)
- [ ] Commit: `feat(demos): the landing shows the feed of the forum`

### Task 8: browser tests (AC-5, AC-7, AC-13 to AC-16, "What must not break")
- **Files:** `tests/e2e/demo-loops.spec.ts`, `demos.spec.ts`, `accessibility.spec.ts`, `reactions.spec.ts`, `reaction-controls.spec.ts`,
  `demo-privacy.spec.ts`, `weight.spec.ts`
- [ ] The whole loop with the keyboard only: community, order, vote, open, reply, back, topic. `@every-browser`
- [ ] A word of 80 letters and 30 emoji at 195 and 320 px, on the feed and on the post; axe on every screen, forced colors included
- [ ] What was typed is in no storage, no address and no request
- [ ] No fixed wait (P-058); each control of a reaction stays clear of its drawing and never makes the page wider
- [ ] Commit: `test(e2e): every screen of the forum demo`

## Risks to look at
- **The reaction of a button that leaves** (posting closes the form): it is drawn on what stays, the new topic's heading, or the label
  points at an empty place (P-086).
- **`Intl.Segmenter`** is missing in older browsers (Firefox before 125), and the project has no `browserslist` of its own: without it,
  the cut falls back to whole characters (`Array.from`), with a test, and never to a package.
- **Weight:** the sample posts in two languages are the largest part. 60 KB with the effects is the limit; measure in task 3, not at the end.

## Final check (before opening the PR)
- [ ] The four checks, `pnpm lint:dead`, `pnpm lint:dup`, `node scripts/check-constitution.mjs`, `pnpm build`, `pnpm test:e2e`
- [ ] Every criterion has a test (AC-1 to AC-19, AC-5b)
- [ ] Every screen looked at in Chromium, on a phone and on a computer, in both languages, in Anime and in Paused
- [ ] Reviewers: quality, front end and UX, and one that only tries to break the text fields (AC-13)
- [ ] `docs/system/products.md`, `effects.md`; `specs/README.md`: "done"
- [ ] `docs/pending.md`: what a real forum needs (moderation, reports, minors) is already there; check it before adding a row
- [ ] The texts of `texts.md` read by the owner (P-049, item 9)
