# Decisions of spec 005

Taken in automatic mode, which the owner authorized on 2026-12-25: each one is what would have been asked, with the recommended
option already taken. Only the plan exists so far: every change costs a line of text.

## D-01: the feed opens on "Most voted"
- **Would have asked:** the spec says "Newest" (AC-1); `docs/briefs/forum.md` says "Most voted", as a choice of the owner on 2026-12-22. Which one?
- **Options:** (a) the spec; (b) the owner's choice in the brief.
- **Taken:** (b). The spec's order was an AI choice. The three orders stay, and "Newest" is one press away.
- **To change:** the first order in task 3 of `plan.md`, and the picture on the landing follows it.
- **Where:** "Changes after approval" in `spec.md`

## D-02: Esc never throws away what was written
- **Would have asked:** the spec says that Esc closes the whole demo and the text is lost; the brief says that Esc never throws a written text
  away. Which one?
- **Options:** (a) Esc always closes the demo; (b) Esc goes back one screen and the draft is kept; on the feed it closes the demo.
- **Taken:** (b). The browser's Back still closes the demo, as in the others, and a closed demo still keeps nothing.
- **To change:** one item of task 5.
- **Where:** "Changes after approval" in `spec.md`

## D-03: a vote does not move the post
- **Would have asked:** in "Most voted", does a post change its place at the moment of the vote?
- **Options:** (a) at once; (b) when the order is chosen again or the person comes back to the feed.
- **Taken:** (b): a list that moves under the finger makes the next tap fall on another post.
- **To change:** one item of task 3.
- **Where:** `plan.md`, task 3

## D-04: the rules can come before the look
- **Would have asked:** the screens wait for the owner's look at the playable page. Does everything wait?
- **Taken:** no: tasks 1 and 2 are rules with no screen, as part 1 of spec 004 was. Tasks 3 to 8 wait.
- **To change:** nothing to undo.
- **Where:** `plan.md`

## Only the owner
- The six questions about the look, at the top of `plan.md`.
- The look of the Forum, on its playable page, before task 3.
- Confirming D-01 and D-02, which change approved criteria.
- The push, the pull request and the merge.

## Not verified
- No code of this spec was written: the plan was checked against the files of today, not by running it.
- Whether the texts of the sample posts fit the 60 KB of the demo: measured in task 3.
