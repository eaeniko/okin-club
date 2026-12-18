# Project journal

The record of what got done, day by day. It helps you remember what you did and why, and it is where
the `build-in-public` skill takes its posts from. It only uses what is here: nothing is made up.

## Files
- One file per month: `docs/journal/YYYY-MM.md` (e.g. `2026-11.md`).
- First line of the file: `# Journal — YYYY-MM`.
- Entries in date order, always added at the end. There can be more than one on the same day.

## Entry format
The `build-in-public` skill's script reads exactly this format. Do not change the field names.

```
## YYYY-MM-DD · <short title: trail item, spec or topic>
- Shipped: <what got done, 1–2 lines>
- Decisions: <decisions and ADR links, or "none">
- Stuck on: <where it got stuck and how it got unstuck, or "nothing">
- Next: <next step>
- In my words: ___
- Share: yes | no (<reason>)
```

- **Who writes it:** Claude, when finishing a task (trail item marked `[x]`, spec finished, end of a
  study session) or when you ask ("registra no diário").
- **In my words** is yours. Claude leaves `___` and never fills it in on its own. If you dictate it,
  Claude copies it the way you said it.
- **Share:** it only counts as yes if the value starts with `yes`. A missing line or any other value
  counts as no. For no, the reason is required: `no (<reason>)`.
- **Posted:** when you say you posted, the line `- Posted: YYYY-MM-DD` goes at the end of the entry.

## Example

A `2026-11.md` file with two entries. Here it is indented so the script does not read the example as
a real entry; in the month's file, the lines start with no space.

    # Journal — 2026-11

    ## 2026-11-04 · F1.6 Tests set up
    - Shipped: Vitest installed and the first test passing in CI.
    - Decisions: none
    - Stuck on: the test could not find the config file; I fixed it by running from the project root.
    - Next: F1.7 Green CI on the first PR.
    - In my words: I understood that the test runs from the folder where I call the command.
    - Share: yes
    - Posted: 2026-11-06

    ## 2026-11-05 · F2.5 Secrets in the vault
    - Shipped: secrets moved to the platform vault and `.env.example` updated.
    - Decisions: ADR 0004 (where the secrets live).
    - Stuck on: nothing
    - Next: F2.6 "hello world" deploy.
    - In my words: ___
    - Share: no (security fix not published yet)

## Do not share
In an open repository, this journal is public. So nothing on this list goes in here, in any case,
not even with `Share: no`:

- user data (screenshots included);
- admin panel;
- internal URL;
- defense detail (limits, anti-spam rules, where things are);
- a flaw not fixed yet;
- a secret;
- database or bucket name;
- a promised launch date.

`Share: no (<reason>)` is for what can stay on record but should not become a post.
