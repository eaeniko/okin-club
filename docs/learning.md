# Concept notebook

> What you have already learned in this project, one concept per row. The tutor (`tutor` skill) looks
> here before explaining and updates it afterwards, to remember where and when you saw each thing. You
> can also edit it by hand. Forgetting is part of learning: a review without remembering does not lower
> the level.

**Levels:** 0 said I know it · 1 seen · 2 understood · 3 done with a gap · 4 done alone

The levels: 0 = you said "sei" (I know it; just a mark, not evidence); 1 = it was explained; 2 = you
explained it in your own words or got the question right; 3 = you completed a `TODO(human)` (a piece the
tutor leaves for you to write); 4 = you did it with no gap and no hint. From 2 to 4, it only goes up
through what you explained or did.

<!-- Example row: | <concept> | 1 | <date>, <file or lesson> | <dates> | -->

| Concept | Level | Where I saw it (date + file or lesson) | Reviews |
|---|---|---|---|
| OWASP Top 10 / Broken Access Control | 1 | 2026-12-18, explained in chat | — |
| Defense in depth (defesa em camadas) | 1 | 2026-12-18, explained in chat | — |
| Monorepo × multi-repo (polyrepo) | 1 | 2026-12-18, research report (okin-studies `research/2026-12-18-repo-strategy.md`) + chat | 2026-12-18 (what Google has that we do not) |
| Single sign-on (SSO) / OpenID Connect: one login for every Okin app | 1 | 2026-12-18, explained in chat (Okin ID across products) | 2026-12-18 (F0.1: "Entrar" on every product landing; the login address is the hard one to move) · 2026-12-18 (owner's words: "one verification for every project" ✓; "the cookies travel to each project" ✗, corrected: each product gets a signed answer and makes its own cookie) · 2026-12-19 (F0.7: "one login per app, is it bad?": one account in the Okin ID, each app keeps its own session) |
| Landing × hub × Okin ID: public showcase, logged-in member area, central login (three separate pieces) | 1 | 2026-12-18, explained in chat (F0.1) | 2026-12-18 (thought the hub address was the Okin ID address; corrected) |
| Host-only cookie (`__Host-` prefix, no `Domain=okin.club`): each subdomain keeps its own session | 1 | 2026-12-18, explained in chat (F0.1) | — |
| Origin (same-origin policy): each subdomain is a separate place for the browser; a third-party script on one origin reaches every page of it | 1 | 2026-12-18, explained in chat (F0.1, why the hub and the login stay off the landing's origin) | 2026-12-18 (the address bar always shows the real origin: `app.okin.club` cannot look like `okin.club`) |
| Rewrite ("invisible URL"): the address bar keeps the clean path while the server serves an internal one (`okin.club/` → `/home` when logged in); it picks the page, it does not protect it | 1 | 2026-12-18, explained in chat (F0.1, GitHub-style addresses) | 2026-12-18 ("is it dangerous?": no; never build its destination from user input, and a clean address cannot save a route from a name collision) · 2026-12-18 (owner noticed `/u/name` is not needed: a fixed page wins over the dynamic `/[name]` on its own) |
| Sequential ID × UUID: a counting ID lets anyone guess other accounts (enumeration); a display number (member #0001) can still count, in its own column | 1 | 2026-12-18, explained in chat (P-010) | — |
| Purpose limitation (finalidade, LGPD): an email collected for one purpose (the waitlist's launch notice) cannot be reused for another (a newsletter) without a new consent | 1 | 2026-12-18, explained in chat (F0.2, why the newsletter stays out of the MVP) | — |
| Journal `Share:` line: a label that says whether an entry may become post material (the weekly post reads only `yes`); it publishes nothing, and in a public repository it hides nothing either | 1 | 2026-12-18, explained in chat (F0.2 journal entry) | — |
| Software licenses: permissive (MIT: use, change, sell, even close it, keeping the notice) × copyleft (AGPL: whoever offers a modified version over the network opens it) × source-available (FSL, BSL: may forbid commercial use, not open source); no open source license forbids making money | 1 | 2026-12-18, explained in chat (F0.4, ADR 0001) | 2026-12-18 (owner asked "can they close it? monetize?" and connected AGPL to the server products on their own) |
| Copyright × trademark: a license covers the code (copyright); the Okin name and logo are a trademark, protected by registration (INPI), not by the license | 1 | 2026-12-18, explained in chat (F0.4) | — |
| Dual licensing + CLA: the owner of AGPL code may sell a separate license to whoever wants to close it; with outside contributors, that needs their agreement (CLA) | 1 | 2026-12-18, explained in chat (F0.4, "closing only with my approval") | — |
| Likely access (ECA Digital art. 1): the law covers a product teenagers are likely to reach, judged by the product itself, not by a "18+" notice | 1 | 2026-12-19, explained in chat (F0.5, ADR 0004) | — |
| Age assurance proportional to risk: low-risk service → the person states their age (self-declaration); social network, bets, prohibited content → a real check; data used to check age serves only that purpose | 1 | 2026-12-19, explained in chat (F0.5, ADR 0004) | — |
| Legal basis (LGPD art. 7): the legal reason to process each piece of data; consent for what the person chooses (the waitlist), legitimate interest for what protects the service (security logs); consent must be provable (art. 8 §2: keep the confirmation time) | 1 | 2026-12-19, explained in chat (F0.6) | — |
| Static rendering × rendering on each request: a page generated at build time runs no code per visit (fast, cheap, little to attack); Next.js still sends React to the browser to wake up the interactive parts, so performance needs written rules | 1 | 2026-12-19, explained in chat (F0.8, ADR 0005) | — |
| "Who calls it?" before building an API: an API exists for a caller (another app, a mobile app, a third party); the site's own form uses a Server Action, and an API with no caller is only surface to protect and test | 1 | 2026-12-19, explained in chat (F0.8: owner asked about an API base "for when it grows") | — |
| Release cooldown (`minimumReleaseAge`) × security patch: waiting 7 days skips the hijacked versions that get caught in the first days; a version with known flaws is the bigger risk, so an official security release gets an exception pinned to its exact version, removed once it is 7 days old | 1 | 2026-12-20, explained in chat (F1.3: Next.js 16.5.2, P-021) | — |
| Trust policy (`trustPolicy: no-downgrade`): pnpm refuses a version published with less proof of origin (provenance) than an earlier one, a sign of a hijacked maintainer account; it kept `eslint-import-resolver-typescript` at 3.10.0 because 3.10.1 came out without the provenance that 4.3.2 already had | 1 | 2026-12-20, explained in chat (F1.3 install) | — |
| Claude's automatic memory: short notes Claude keeps outside the repository, in a folder named after the project's path (`~/.claude/projects/<path with dashes>/memory/`); renaming the project folder makes Claude start with an empty one, so the old notes must be copied over; what matters lives in the repository (handoff, pending items, specs), never only in the memory | 1 | 2026-12-20, explained in chat (root folder renamed to `okin-global`) | — |
| Pre-commit hook with gitleaks: before each commit, lefthook runs gitleaks on the staged files only and stops the commit if one looks like a secret (a key, a token); without it, a key pasted by mistake goes into the history, and in a public repository bots find it within minutes; CI's `gitleaks` job checks again, because a local hook can be skipped or missing on another machine | 1 | 2026-12-20, F1.8 (`lefthook.yml`; a staged fake token was blocked, a clean file passed) | 2026-12-20 (F2.5: `gitleaks git --log-opts="--all"` scanned every commit of every branch, not only the staged files) |
| Account inventory × vault: the inventory says which critical accounts exist and whether each has 2FA by app, recovery codes saved off the computer and its password in the manager, with the review date; it never holds a password, a recovery code, a 2FA seed, a recovery email or phone, or where the paper codes are kept. The vault (the password manager) keeps the secrets, and the inventory can live inside it, encrypted, instead of a plain-text file. A file name is not a defense: whoever controls the computer reads everything on it, so the protection is 2FA plus codes off the computer | 1 | 2026-12-20, explained in chat (F1.10: owner asked why keep `contas-criticas.md`) | — |
| Recovery chain without a circle: list what opens each account from zero (new phone, no computer); if A recovers through B and B through A, losing one device locks out both. Here: master password in the owner's head plus the vault's recovery code with someone outside every account open the password manager, which holds each account's recovery codes. 2FA codes (TOTP) stay in a separate authenticator app: in the same vault as the password, whoever opens the vault has both factors | 1 | 2026-12-20, explained in chat (F1.10: owner asked where to keep the password manager's own recovery) | — |
| DNSSEC: a signature on the DNS answers, so a resolver can tell a forged answer (one that sends visitors to another server) from the real one; it is turned on where the DNS lives, and Vercel's nameservers do not offer it, so keeping the DNS there is a trade-off to record in an ADR | 1 | 2026-12-20, explained in chat (F2.1: the `okin.club` DNS is on Vercel's nameservers, P-028) | — |
| HTTP redirect 307 × 308: both keep the request method; 308 is permanent, so browsers and search engines remember it and treat the target as the official address, while 307 is temporary and asked again on every visit. In Next.js, `permanent: true` gives 308 and `false` gives 307 | 1 | 2026-12-20, explained in chat (F2.1: `www.okin.club` answered 307) | — |

## Trigger phrases

<!-- Your own phrases that also call the tutor, besides the ones the kit already has ("não sei",
"o que é", "me explica"...). Write one per line, starting with a hyphen and a space, as in "- tô perdido".
Up to 50 phrases, each up to 60 characters. A phrase counts as plain text (not a regex) and is
compared without accents and without capitals. The tutor asks before adding one. -->
