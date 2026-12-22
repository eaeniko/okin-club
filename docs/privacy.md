# Privacy and LGPD: the project's decisions

> Technical guidance so the project meets the basics of the LGPD (Brazil's data protection law). **It
> is not legal advice.** With sensitive data (health, biometrics, religion, sexual orientation...),
> financial data, an audience under 18 or users in the European Union, talk to a lawyer.
>
> The LGPD applies to any app that processes data of people in Brazil for an economic purpose (charging,
> advertising, getting customers), even a small one. The size changes deadlines, not the duty to protect.
> Update this file in the same PR that collects a new piece of data or adds a provider.

## Personal data inventory
Every collected field needs its purpose written here. **Without a purpose, the field does not go** into
the form or the database (CPF, birth date, phone, address "because it might be useful" stay out).

okin.club has no login, no database and no analytics in the MVP (`docs/product.md`). Providers are
confirmed by ADR 0005 (stack, F0.8): Vercel for hosting, Resend for email. If one changes, this table
changes in the same PR. The waitlist spec may add a database of our own for the list (ADR 0005); if it
does, "Where it lives" for the email changes in that PR.

| Data | Purpose | Legal basis (LGPD art. 7) | Where it lives (service / country) | Retention | Who accesses it |
|---|---|---|---|---|---|
| IP and user agent (every visit, MVP steps 1 to 3) | security and blocking abuse | legitimate interest | hosting request logs (Vercel / United States) | the plan's log retention (Hobby: about 1 hour) | owner |
| Email (waitlist, MVP step 3) | the launch notice and the invitations, nothing else (no newsletter) | consent, confirmed by double opt-in | email provider (Resend / United States) | until the person is invited and joins, unsubscribes or asks for deletion; unconfirmed after 30 days: deleted | owner |
| Date and time of the confirmation (waitlist) | proving the consent (LGPD art. 8 §2) | legal obligation | with the email | same as the email | owner |

Not collected, on purpose: name, age or birth date (ADR 0004), phone, location, cookies, analytics,
advertising identifiers.

**Old landing list (Formspree):** two emails of people the owner knows (P-005). The owner talks to them
directly and adds them to the new waitlist only with their ok, through its normal double opt-in; then
the Formspree form and its data are deleted. Nothing is imported automatically.

## Providers that receive data (processors)
| Provider | What it receives | Country where it processes | Policy link (checked in F3.5) |
|---|---|---|---|
| Vercel (hosting) | IP and user agent of every request | United States | https://vercel.com/legal/privacy-policy |
| Resend (email, from MVP step 3) | waitlist email and confirmation time | United States | https://resend.com/legal/privacy-policy |
| Formspree (old landing, until the step above) | the old waitlist emails | United States | https://formspree.io/legal/privacy-policy |

A provider outside Brazil is an international transfer: it has to appear in the privacy policy (F3.5).
Never send personal data to AI, analytics or session replay without it being here, in the policy and
with redaction.

## Data subject rights (art. 18)
- **Channel:** `privacy@okin.club`, forwarded to the owner's inbox; set up before the waitlist goes
  live (required even without a data protection officer).
  Response time: 15 days.
- **See and download one's own data:** through the channel (the only data is the email and its
  confirmation time).
- **Correct:** sign up again with the right email; the old one is deleted on request.
- **Delete:** the unsubscribe link in every email removes the person from the list; a request through
  the channel deletes it from the email provider within 15 days.
- **Withdraw consent:** the same unsubscribe link.

## Cookies and tracking
- **None in the MVP:** no cookies, no analytics, no pixels, no session replay, so no banner.
- The demos of the landing keep nothing: what a person types stays in the page's memory and is gone when the demo closes.
- Links to Discord, GitHub, YouTube, X, Instagram and LinkedIn are plain links, never embeds (an embed
  loads a third-party script that receives the visitor's IP and may set cookies).
- Fonts and images served by the site itself, never from a third-party CDN such as Google Fonts (it
  receives every visitor's IP).
- Adding analytics or ads later: a decision of its own (A26), then a banner with **"Reject all" as
  visible as "Accept"**, nothing pre-checked, loading only after acceptance.

## Retention
- A period per type of data (the table in "Personal data inventory"). No logs of our own in the MVP:
  only the hosting's request logs.
- Logs without unnecessary personal data and without secrets.

## When to update this file
In the same PR, or the same day for a change made outside the code:
- a new piece of data, a new form field or a new provider (hosting, email, analytics, AI, payment);
- a plan or region change of a provider (e.g. Vercel Hobby → Pro changes the log retention; a new
  database region changes "where it lives");
- turning on analytics, ads, cookies, accounts or anything shared between users (also ADR 0004);
- a change in a provider's privacy policy that affects what it receives;
- and in the monthly routine (trail F7.6): read the inventory against what is live.

## Payments
None on okin.club. If it ever charges: the provider's hosted checkout (Stripe Checkout, Mercado Pago, Asaas...). No card field in our HTML, JS
or server. Never store a card number, CVV or full bank details.

## Children and teenagers
- Is the app for minors, or may they use it? **Yes: people aged 13 and over** (ADR 0004). The site is
  likely to be accessed by teenagers, so the ECA Digital (Law 15,211/2025, in force since 2026-03-17)
  and LGPD art. 14 apply.
- No age gate and no age or birth date field anywhere; the waitlist shows "for people aged 13 and
  over" and collects only the email. Anyone who says they are under 13 has their data deleted.
- The most protective settings by default; no profiling for advertising; no loot boxes; notifications
  and rewards for time of use off by default. Review it with a lawyer before okin.club gains accounts
  or content shared between users.

## Data incident
Follow `docs/runbooks/data-incident.md`. Summary: contain, assess the risk; if relevant, notify the
ANPD and the data subjects within **3 business days** (6 for a small-sized processing agent); **record
every incident for 5 years**, even those that do not need to be notified (ANPD Resolution CD/ANPD No. 15/2024).

## Public pages
- [ ] `/privacy` published, in plain language, consistent with "Personal data inventory" and "Providers
      that receive data".
- [ ] `/terms` published.
- [ ] The data subject channel visible in the app and in the policy.

References: LGPD (Law 13,709/2018); ANPD Resolution CD/ANPD No. 2/2022 (small-sized processing agents);
ANPD Resolution CD/ANPD No. 15/2024 (incidents); ANPD cookie guide (2022); ECA Digital (Law 15,211/2025).
