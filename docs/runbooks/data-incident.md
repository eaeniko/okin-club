# Runbook: users' data exposed or leaked

> Examples: a route that returned another user's data (IDOR), an open bucket or table, a key with
> database access leaked and used, an exposed backup, a published log with personal data.
> This is technical guidance, **not legal advice**: with sensitive, minors' or financial data, talk to
> a lawyer right at the start.

## Contain (now)
- Turn off the route/feature, fix the policy (RLS, bucket rule), revoke the access or the key
  (`docs/runbooks/leaked-key.md`).
- If needed, take the app down for a few minutes. Containing comes before understanding.

## Preserve evidence (before deleting anything)
- Logs, times (start and end of the exposure), what was exposed, how many people, who accessed it.
- Keep it out of the agent's reach and without copying the personal data itself into the report.

## Assess the risk (LGPD, ANPD Resolution CD/ANPD No. 15/2024)
The incident is **relevant** when it may significantly affect the data subjects **and** involves at
least one of these:
- sensitive data (health, biometrics, religion, racial origin, sexual orientation, political opinion...);
- data of children, teenagers or elderly people;
- financial data;
- **authentication data** (passwords, password hashes, session tokens);
- data protected by confidentiality;
- data at large scale.

## Notify (if relevant)
- **ANPD and the data subjects within 3 business days** of learning about the incident (**6 business
  days** for a small-sized processing agent). Additional information within 20 business days.
- ANPD channel: <https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis>
- Message to the data subjects: plain language; what happened, which data, what has already been done,
  what the person should do (e.g. change the password), the contact of the data subject channel.
- Never "hide it" or "wait for it to pass".

## Fix the cause
- An automated test that reproduces the problem (e.g. user B tries to read user A's data → 404).
- A normal PR with a "large" spec (personal data is never mini), a security review and green CI.

## Record (required, keep for 5 years)
Every incident is recorded, **even those that do not need to be notified**.

| Date/time learned | What happened | Data and number of people | Relevant? Why | Notified to ANPD/data subjects on | Cause | Fix |
|---|---|---|---|---|---|---|
| | | | | | | |
