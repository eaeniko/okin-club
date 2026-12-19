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

| Data | Purpose | Legal basis (LGPD art. 7) | Where it lives (service / country) | Retention | Who accesses it |
|---|---|---|---|---|---|
| <email> | <login and account notices> | <performance of a contract> | <Supabase / region X> | <until the account is deleted + 30 days of backup> | <system, admin> |
| <IP and user agent> | <security and anti-fraud> | <legitimate interest> | <hosting logs> | <30 days> | <admin> |

Most common legal bases: **performance of a contract** (account, delivering the service), **legal
obligation** (invoice), **legitimate interest** (security, fraud prevention), **consent** (marketing,
non-essential cookies, optional analytics). Sensitive data (art. 11) requires a specific basis.

## Providers that receive data (processors)
| Provider | What it receives | Country where it processes | Policy link |
|---|---|---|---|
| <e.g. Supabase, Vercel, Stripe, Resend, AI provider> | <...> | <...> | <...> |

A provider outside Brazil is an international transfer: it has to appear in the privacy policy.
Never send personal data to AI, analytics or session replay without it being here, in the policy and
with redaction.

## Data subject rights (art. 18)
- **Channel:** <privacy@YOURDOMAIN> (required even without a data protection officer). Response time: <15 days>.
- **See and download one's own data:** <a button in Settings (JSON/CSV) or a process through the channel>.
- **Correct:** <where>.
- **Delete account and data:** <a button in Settings → deletes from the database, the storage and the
  providers (e.g. the Stripe customer, the email list) within X days; backups expire within Y days>. App
  stores also require account deletion.
- **Withdraw consent:** <where>.

## Cookies and tracking
- A banner with **"Reject all" as visible as "Accept"**; nothing pre-checked.
- Analytics and marketing pixels **only load after acceptance**; the choice can be revisited.
- Alternative: analytics without cookies and without personal data (aggregated). Its legal footing is
  case by case.

## Retention
- A period per type of data (the table in "Personal data inventory"). A scheduled job deletes or
  anonymizes what expired (logs, backups, analytics, AI prompts).
- Logs without unnecessary personal data and without secrets.

## Payments
The provider's hosted checkout (Stripe Checkout, Mercado Pago, Asaas...). No card field in our HTML, JS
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
