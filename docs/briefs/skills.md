# Brief: Skills

Updated 2026-12-23 · from specs 002 and 003. Color `#ea8700` (since 2026-12-28); the Oki wears a graduation cap.

**In one sentence:** all your courses, from every platform, on one shelf.
**For whom:** people with courses spread over several platforms, bought and forgotten.

## Decided
- The first screen answers "where did I stop?": the course in progress, its lesson, its bar and one button (spec 003).
- "Suggestion for today" is the started course closest to its end, and it says why. It is a rule, not AI, and is never called AI.
- A weekly goal counted in lessons; the shelf filters by platform.
- The courses are also a **skill tree** that grows with the lessons.
- **"Where do you study?" (owner, 2026-12-22):** people vote for the platforms they use, before the app exists; the most voted get an
  easier way in first. First names: Udemy, Alura, Coursera, Google Skills, DIO, Origamid, Curso em Vídeo, Danki Code, plus a field
  for another one. A vote sets the order; it promises nothing.
  **How to vote (owner, 2026-12-23): practical, on the landing itself.** One tap on a platform, with no form and no email first. This
  replaces the AI's proposal of putting the question inside the waitlist form.
  Proposed (AI), for its spec: up to three platforms; a second tap takes the vote back; the number rolls at once and the browser remembers
  the choice. After the vote, an optional line offers the notice of the launch, which is the waitlist.
  The count: one vote per browser and a limit of requests per network, without keeping the IP address. That slows cheating down, it does
  not stop it, so the page says "votes", never "people", and the number only sets the order.
  It needs one small place on a server to keep the numbers. The waitlist may need one too, so it is chosen once, for both, in the spec that
  comes first (ADR 0005 leaves that choice to the waitlist spec: update it). The look comes before that, in a playable page whose numbers
  are marked as an example. Discord is only one more place to talk (owner), not a poll.
  **Changed (owner, 2026-12-24):** no server of our own for now. The vote is a form outside the site, anonymous and with no email, where a person
  picks several platforms and may suggest another. The totals are copied to the site once a week. The notice by email comes later, apart (P-071).
- The person adds the courses. Reading a platform's data is a later decision, with its terms read first.

## Look and motion
- Books and shelves in warm orange, a tree at night. Pictures of the theme of a course, never its official cover (CC0, `ASSETS.md`).

## Ideas from a reference (owner, 2026-12-23: a gamer profile site; ideas only, nothing copied)
- **One profile that adds up every platform:** courses, lessons, hours and finished courses in one line, and where each came from.
- **A map of the last 90 days** of study, one square a day. In Relaxed an empty day is only an empty square, with no broken streak.
- **A radar of subjects:** where the person studied most (design, code, languages).
- **Medals by kind** (finished a course, finished a path, helped someone), with few levels.
- **"+ Record" always at hand,** and a diary that asks "What did you study today?".
- **A course review** with stars, hours spent and how much of it was finished: an opinion from who really did it.
- **Course of the month:** people vote on four, who gets to 30% in the month earns something, and a course already picked waits six months.

## To decide in the app
- How a course gets in: by hand, by pasting an address, by a file. What is kept about paid courses (names and progress, never their
  content).
- A public study map (P-009): which data may be seen, and who turns it on.
- The names of the platforms in plain text, with no logo, and a line saying there is no partnership.
- How a finished lesson becomes something in LIT, through its interface and with the person's permission (root rules 3 and 4).
