# Spec 005: The Forum demo: communities, a feed, topics and replies you write

- **Size:** normal (demo logic and free text that never leaves the page; no data, no login, no new package)
- **Status:** approved (owner, 2026-12-22: "ja pode lançar em paralelo pra começar a fazer", after answering the open
  questions). The choices marked "AI" wait for the owner's review on the preview.
- **Date:** 2026-12-22
- **System areas affected:** products, effects
- **Branch:** `feat/005-forum-demo`
- **Depends on:** spec 004 (its shared pieces in `src/features/demos/`). The Forum does **not** use 004's tab bar: it has
  screens with Back (feed → post, feed → new topic), not tabs.

## Modules applied
- [x] Front end and UX: `specs/_modules/front-ux.md`

## Objective
Today the Forum demo is one topic with three replies (spec 002). The owner wants it to show what the Forum is for: pick a
community, read a feed, **open a topic and reply to it, and start a topic of your own, in your own words**, mark the reply
that helped, and see the community's mission and rules. It is the second demo with free text, after the LIT task field.

## Out of scope
- "Save to Tracker" and any app reacting to another (P-048).
- Following communities, a profile, notifications, search, pictures in a new topic, editing or deleting what you wrote.
- Reporting, blocking and moderation: a real forum needs them; a demo where only you write does not (new pending row).
- "N people online", "N people typing" and any count that moves by itself: they fake live users.
- Keeping anything after the demo closes; a waitlist or "I want this" vote.

## Acceptance criteria (testable)
**Feed and communities**
- **AC-1:** The demo opens on the feed of "All": the sample posts of every community, newest first. Each post shows its
  community, made-up author, age ("2 h"), title, a short body, its tag, its vote count and its reply count.
- **AC-2:** A community control (All + 4 communities, names in `texts.md`, no "c/" prefix) filters the feed. It is the
  shared `ChoiceButtons` (`aria-pressed`), keyboard-operable.
- **AC-3:** An order control has "Newest", "Most voted" and "Waiting for a reply" (only posts with no reply, newest first).
  Ties in "Most voted" go to the newest. A filter with nothing to show says so and offers "Start a topic".
- **AC-4 (unit):** `forum-state.ts` has pure functions for filter, order, vote, reply, new topic, "this helped" and the
  mission; the demo calls them and keeps no rule of its own.
- **AC-5:** Each post by someone else has two vote buttons, up and down (`aria-pressed`), with the score between them. One
  vote per post: pressing the other button moves the vote, pressing the same one takes it back. The score is the same on
  the feed and on the post page.
- **AC-5b (unit):** The person starts with 5 points ("Your points: 5"). Voting up is free. Voting down costs 1 point, given
  back when the vote is taken back or turned into an up vote. With no point left the down button stays, does nothing
  (`aria-disabled`) and says why. No action of the demo gives points.
- **AC-6:** From 1024 px, the community's description, the mission and the rules sit in a column beside the feed. Below
  that, they are in a closed `<details>` ("About this community") above the feed. No sideways scroll at 320 px.

**Post page**
- **AC-7:** Activating a post's title opens its page: the post, then its replies, oldest first, then the reply field. The
  focus goes to the post's heading. "Back to the posts" returns to the feed with the same community and order, and the
  focus on that post's title.
- **AC-8:** Each reply by someone else has "This helped" (`aria-pressed`). Marking it outlines the reply and adds 1 to the
  mission; unmarking takes it back. The person's own replies and posts have neither "This helped" nor a vote button.
- **AC-9 (unit):** The mission reads "Replies that helped someone this week: N of 50", starting at 46 (sample). Reaching 50
  fires the `unlock` reaction once per crossing; past 50 the bar stays full and the count keeps going.

**Free text (topic and reply)**
- **AC-10:** "Start a topic" opens a form: community (the one being viewed, or General from All), tag (one of four,
  Question by default), title (required) and body (optional). "Post" opens the new topic's page by "You", "now", 0 votes,
  0 replies; Back shows it first in Newest, in its community and in All, and in "Waiting for a reply". Cancel goes back
  with nothing added.
- **AC-11:** On a post page the reply field ("Write a reply") posts a reply by "You", "now", at the end of the list; the
  post's reply count goes up on both screens and it leaves "Waiting for a reply". The field empties and keeps the focus.
  Two example buttons fill the field (they do not post), as the LIT examples do.
- **AC-12 (unit):** Limits: title 80, body 500, reply 300, counted as the browser's `maxLength` counts (UTF-16 units). The
  text is trimmed at both ends; inside a body or reply, runs of blank lines become one. Empty or spaces-only is refused:
  nothing is added, the field says why (`aria-invalid` + message) and keeps the focus. Text past the limit (a script
  bypassing `maxLength`) is cut at the limit **without splitting an emoji or an accent** (whole graphemes,
  `Intl.Segmenter`).
- **AC-13:** What the person types shows exactly as typed, as text: `<b>hi</b>`, `**hi**`, `<img src=x onerror=alert(1)>`
  and `https://example.com` appear literally; no element is created from them and no link is made clickable. No
  `dangerouslySetInnerHTML`, no Markdown parser. Line breaks in a body or reply show as line breaks.
- **AC-14:** A word of 80 letters with no space, and a line of 30 emoji, wrap inside the card at 320 px (`wrap-anywhere`):
  no sideways scroll, no text hidden. Emoji are counted, cut and shown whole (AC-12).
- **AC-15:** The fields have a visible label, the limit in their description ("Up to 80 characters"), `spellcheck=false`
  and `autocomplete=off`, as in LIT (the browser's online spelling check would send the text out). The form's submit is
  always prevented: the site's policy has `form-action 'none'`.

**Everything else**
- **AC-16:** Every action has its reaction and a `role="status"` sentence (spec 002 AC-15): vote and its undo, "This
  helped" and its undo, posting a topic, posting a reply, the mission reached. Paused shows the sentence only.
- **AC-17:** Above the feed, one line says the posts and people are examples and the Forum is not open yet.
- **AC-18:** The showcase on the landing is a still picture of the first three posts of the feed, drawn from the same data
  the demo starts with, with no field (spec 002 AC-5).
- **AC-19:** Closing and opening the demo starts over: the person's topics, replies, votes and marks are gone.

**What must not break:** spec 002 AC-9 (nothing stored, no request outside the site, no policy break), AC-20 (axe:
`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`), AC-21 (keyboard, visible focus, 320 px), AC-23/AC-24 (no `'unsafe-inline'`,
script hashes checked in the build), AC-27 (`tests/e2e/weight.spec.ts`: 15 KB on arrival, **60 KB for the Forum demo with
the effects**); spec 003 AC-1 to AC-3 (motion). Files up to 300 lines and functions up to 100 in `.tsx`: the demo is split
into a feed screen, a post screen, a topic form, a reply form and the community panel; texts and sample posts in their own
files.

## Data and privacy
- **Personal data involved:** whatever the person chooses to type. It stays in the tab's memory (React state), is never
  sent, stored, logged or measured, and is gone when the demo closes (AC-19, spec 002 AC-9). The site has no analytics.
- The keyboard's own prediction or cloud dictation (phone) is outside the site's control; nothing in the page sends it.
- Sample people and posts are invented, suitable for 13+ (ADR 0004): no real person, brand, community or work.

## Security (who can do what; abuse)
Security and data: not applicable, no trigger (no route, no Server Action, no request, no storage). The only risk is
script injection through what the person types: AC-13 (rendered as text) and the existing policy (spec 002 AC-23). Abuse
reaches only the person's own tab: a huge paste is cut by `maxLength` and AC-12.

## Errors and edge cases
- Enter twice fast: the field is empty after the first post, so the second is refused (AC-12), nothing doubles.
- A filter with no posts: AC-3's empty state. A new topic in a community you are not viewing: the feed switches to it.
- Browser Back or Esc closes the whole demo, as in every demo (spec 002 AC-8); what was typed is lost, as promised.
- An emoji typed at the last allowed unit: the browser refuses it whole; it never shows half.
- Right-to-left or mixed scripts: shown as typed (`dir="auto"` on what the person wrote).

## Decisions
- **Up and down votes, on posts (owner, 2026-12-22):** arrows are common to forums, and a bad post can be voted down.
- **A down vote costs a point (owner's idea; AI chose that only the down vote does).** Paying makes people think before
  pulling someone down, which matters with an audience aged 13 and over; charging for the up vote too would make thanking
  someone cost something. The price is one constant. How points are earned belongs to the real Forum.
- **Replies have no votes (AI):** they are judged by "This helped", which feeds the mission.
- **Order names "Newest", "Most voted", "Waiting for a reply" (AI).** Plain words instead of "Hot"/"Following": no hidden
  ranking to explain, no "following" without an account, and the third sends people where help is missing.
- **Screens, not tabs (AI).** Feed → post → Back is how a forum is read; 004's tab bar is for apps with sibling screens.
- **Sample mission count (AI).** 46 of 50 is part of the example, like the vote counts; it never moves by itself.
- **Limits in the browser's units (AI).** One count for `maxLength` and the rule, so the field and the check agree; an
  emoji costs 2 or more. Graphemes only decide where a cut falls.
- **Rules (AI):** kindness first; mark spoilers; no spam; no personal info, yours or anyone's (`texts.md`).
- **The internal screens do not change the address (AI).** Same as the other demos; nothing typed is worth keeping.

## Changes after approval
Both follow `docs/briefs/forum.md`, which has the owner's words of 2026-12-22 and what was learned from the prototype (2026-12-25, in
automatic mode; `decisions.md`, D-01 and D-02).
- **AC-1, AC-3, AC-18:** the feed opens on "Most voted", not on "Newest". The picture on the landing follows it. AC-10 still checks the new
  topic first in "Newest".
- **"Errors and edge cases", Esc:** on a post or in a form, Esc goes back to the feed and keeps what was written; on the feed it closes the demo. The
  browser's Back still closes the whole demo, and a closed demo keeps nothing (AC-19).

Asked by the owner on 2026-12-25 and 2026-12-26, seen in a drawing:
- **AC-10:** the form is one sheet. The community is a menu on top of it ("Post in ..."), and the tag is a label under the title that opens the same list.
  No column of choices. On a computer the card is drawn beside it while the person types.
- **AC-5b (2026-12-27):** the person starts with 3 points, not 5: with 5 sample posts nobody could see what happens with none left. Pressing the blocked arrow
  writes the reason on that post too.
- **AC-20:** `#` in the title opens the list of tags where the person is typing; what comes after it filters the list. Arrows and Enter, or a tap, choose; Esc
  closes only the list. The `#` and its letters leave the title. The button of the label does the same with no shortcut. While the person has not chosen, plain rules
  suggest a tag (a title that ends in "?" is a Question), with no AI.
- **AC-21:** `@` in the text of a topic or in a reply opens a list of made-up people, some with a verified badge, which has a name for a screen reader. It works as
  AC-20 and leaves the name in the text, highlighted, never a link. Nobody is called: the people do not exist. What is typed with no choice stays plain text (AC-13).
- **AC-22:** the closed picture on the landing (AC-18) shows the Forum working by itself, in a short loop: a vote, a topic being written with its `#`, a cell of
  the hive. It moves only while it is on the screen, stops in Paused and with reduced motion, and then is the still picture of AC-18. The other four apps: P-097.

Approved by the owner on 2026-12-31, from pictures (`pictures/`; the first post started at 657 px of 844 on a phone, P-101). The pieces come from the new LIT (spec 015):
- **The frame:** the line of the site, then a header with the Oki, "Forum", the purse and the level, the same on a phone and on a computer. The effects are in the profile, which opens from the level.
- **AC-23 (e2e):** at 390 × 844 px the first post starts at 270 px or less with the square open, and at 225 px or less with it folded. No sideways scroll at 320 px.
- **AC-2, AC-3:** no open rows of buttons. The community is the title of the screen and opens a list; the order is a button beside it that opens another. A sheet from below on a phone, a list under
  the button on a computer. Each says which one is chosen. The empty state stays.
- **AC-5b:** the purse, with the number of points, is in the header. The profile says what a down vote costs; the reason on a blocked post stays.
- **AC-24, the level:** the header shows level 2, fixed, as an example. The profile says that it is one, and that XP comes from helping others. Nothing in the demo gives XP: the sample people cannot thank
  anybody. How much helping gives, and whether XP is one for all of Okin, belongs to the real Forum (P-095).
- **AC-25, the square is a lasting part of the Forum**, not a drawing of the example: it is where the Oki says what is happening. It never changes by itself. In the demo it has the mission, first, and the
  post that waits for a first reply, which opens on a tap and leaves when it gets one. The person changes from one to the other with a swipe, or with a button (WCAG 2.5.7), and sees that there is more
  than one. The event of the month and other news come with the real Forum.
  The swipe is an idea of the owner, approved from its pictures on 2027-01-01 (`swipe-1-mission.png` to `swipe-3-waiting.png`, `computer-swipe-waiting.png`; with one message left, `square-b-open.png`):
  - Only the bubble moves, and the square keeps its height (88 px), so AC-23 stays. A piece of the next message shows at the edge.
  - The button is the Oki, at the left end, with two marks and an arrow under it. The arrow that folds (AC-26) is at the right end. With one message left, the marks and the arrow leave and the Oki is only a drawing.
  - A swipe never counts as a tap on the message, and the page still scrolls up and down from the square. With reduced motion or in Paused the message changes with no sliding.
  - Each change has its sentence for a screen reader (AC-16), and the message out of sight is not read nor reached with Tab.
  - Folded and opened again, it starts at the mission (AI). At 50 of 50 the mission stays, with the words of AC-9 (AI).
- **AC-26, the square folds:** an arrow with a name for a screen reader folds it into one line that still shows the mission ("46 of 50"), and a tap on the line opens it again. The control says whether it is
  open, and the focus stays on the control that takes its place. The demo keeps nothing, so it comes back open (AC-19); the real Forum remembers it.
- **AC-6:** on a computer the right column has two cards: the square with the hive, and the community with its description and rules. On a phone the mission and the rules are in a sheet, opened from the hive or
  from the list of communities, in place of the closed `<details>`.
- **AC-7, AC-11:** on a post the reply field stays at the bottom of the screen, and "Create" is not there. The two examples are at the end of the replies.
- **AC-9:** the mission reached shows in the square too. The count is the same in the square, the line, the sheet and the column.
- **AC-10:** "Create" opens the sheet at once, with no menu between: there is only one thing to create. It floats on a phone and stands above the feed on a computer. Closing the sheet keeps the draft.
- **AC-16:** folding, opening and changing the message of the square have their sentence too.
- **AC-17:** the line of the site says that posts and people are made up, and is always in sight. On a computer it also says that the Forum is not open yet; on a phone, the profile says it.
- **"Out of scope", "a profile":** a small one comes in, with the points, the level, the example notice and the effects. No name, photo or edit.

## Open questions
None. Asked on 2026-12-22 and not answered, so the AI's recommendation stands until the preview: the phone's Back closes
the whole demo, like the other demos. The sample texts join P-049, item 9.
