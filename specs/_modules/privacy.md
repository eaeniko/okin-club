# Module: Privacy (LGPD)

Goes deeper into the required section **Data and privacy**. Base: B13 (LGPD, ANPD, ECA Digital), B05 (personal data in logs and monitoring), B11 (data sent to AI). It is technical guidance, not legal advice: sensitive data, minors, health or finance call for a talk with a lawyer.

## When to apply
- A new field with personal data: name, email, CPF, phone, address, birth date, location, photo, IP, content written by the user.
- Sensitive data (health, biometrics, religion, racial origin, sexual orientation, political opinion) or financial data.
- A new service that receives users' data: email, SMS, analytics, session replay, error monitoring, AI, payment.
- New cookies, pixels or analytics.
- Account deletion, data export, retention or backup of personal data.
- An audience that may include people under 18.

## Sections to paste into the spec

### Inventory (one row per new piece of data)
| Data | What for | Legal basis (LGPD art. 7) | Where it lives (service and country) | For how long | Who accesses it |
|---|---|---|---|---|---|

Questions: is this field really needed? What happens if we don't collect it? Is it sensitive data (art. 11)? Will it be used for another purpose besides this one?

### Third parties
- Which new service receives personal data? What exactly does it receive? In which country does it process it? Is it in the privacy policy?

### Rights of the data owner
- Does the new data go into the export ("download my data") and into account deletion (database, Storage and providers)?
- Does it need consent? How does the person withdraw it?

### Cookies and tracking
- Is the new script essential for the app to work? If not, it only loads after "accept", with "reject all" on the first level.

### Special audiences
- May minors use the app? If yes, what changes (more protective default, no profiling for ads, ECA Digital)?
- Will there be users in the European Union? If yes, the GDPR also applies: record it in Decisions.

### Filled-in example (SMS reminder in "Easy Booking")
> | Data | What for | Legal basis | Where it lives | For how long | Who accesses it |
> |---|---|---|---|---|---|
> | the customer's phone | appointment reminder | performance of a contract | Supabase (Brazil) and SMS provider (USA) | until the account is deleted + 30 days of backup | system and salon owner |
>
> **Third parties:** the SMS provider receives the phone and the reminder text (without the service's name); it goes into the policy and into `docs/privacy.md` as an international transfer.
> **Rights:** the phone goes into the export; deletion removes it from the database; the provider's retention period is written down.
> **Cookies:** none new. **Minors:** not the target audience; we don't collect age.
> **Left out:** the birth date will not be collected (no purpose).

## Done when
- [ ] `docs/privacy.md` updated with the inventory, the providers and the country of each one.
- [ ] Privacy policy consistent with what the app really does (providers, AI, analytics).
- [ ] Account deletion and export cover the new data (a test or a documented step).
- [ ] No personal data in a log, URL, analytics event or AI prompt without it being planned and redacted (B05, B11).
- [ ] Non-essential scripts only after consent; "reject all" as visible as "accept".
- [ ] Retention defined and, if there is a period, a routine that deletes.
- [ ] Payment only through a hosted checkout: no card field in the app.
- [ ] Sensitive data or an audience of minors: a warning recorded in Decisions, with the recommendation of a lawyer.

## Reviewer
`privacy-reviewer`. AI involved: also `ai-reviewer`. A new table: `data-reviewer`.
