# Module: Data (database, migrations, RLS)

Goes deeper into **Data and privacy**, **Security** and **Errors and edge cases** for the database. Base: A09 (Postgres, migrations, modeling), B03 (RLS, grants, Storage), B06 (constraints and transactions). Core idea: the database guarantees the rule, not an `if` in the code.

## When to apply
- A new or changed table, column, index, view or function.
- A migration that removes, renames or changes the type of something; a data backfill.
- An RLS policy, grant, Firebase rule, bucket or Storage policy.
- A new listing or a heavy query; a seed; switching database or ORM.

## Sections to paste into the spec

### Model
| Table.column | Type | Nullable? | Rule in the database (UNIQUE, CHECK, FK) | Index |
|---|---|---|---|---|

Questions: are dates `timestamptz`? Money in cents (`bigint`) or `numeric`? Which business rule can the database guarantee on its own?

### Access (who reads and writes each row)
| Table | Read | Create | Edit | Delete |
|---|---|---|---|---|

Questions: only the owner, members of the same team, admin, or the public? Is there a field the user can never change themselves (role, plan, balance, payment status)? Which operations get a `grant` to `authenticated`? Is anything public (`anon`)?

### Migration
- Does it only add? If it removes or renames: which expand/contract steps and over how many deploys?
- Is there a recent backup before it? How do you go back if it goes wrong?

### Queries and volume
- Which listings use the table? Do they have cursor pagination? Is there a risk of one query per item (N+1)?
- How many rows in a year? Does it need a retention period or a trash bin (soft delete)?

### Filled-in example (appointments table in "Easy Booking")
> | Table.column | Type | Nullable? | Rule in the database | Index |
> |---|---|---|---|---|
> | appointments.starts_at | timestamptz | no | UNIQUE (professional_id, starts_at) | yes, together with professional_id |
> | appointments.deposit_cents | bigint | no | CHECK (deposit_cents >= 0) | no |
> | appointments.status | text | no | CHECK (status in ('pending','paid','canceled')) | no |
>
> **Access:** a customer reads and creates their own (`client_id = (select auth.uid())`); salon members read and edit the salon's (`private.is_member(salon_id)`); nobody deletes (canceling = changing the status); a paid `status` only changes on the server, in the webhook.
> **Migration:** only adds; RLS on; `grant select, insert, update on public.appointments to authenticated`.
> **Queries:** a professional's daily schedule uses the `(professional_id, starts_at)` index; history paginated by cursor.

## Done when
- [ ] A new, versioned migration; no migration already applied was edited; no `db push` or `reset` outside the local environment.
- [ ] RLS on and one policy per operation on each new table; UPDATE with `using` and `with check`; explicit `grant` (required on Supabase since 2026-10-30).
- [ ] A test that proves another user cannot read or change it (pgTAP or two authenticated clients) (B03, A06).
- [ ] Constraints for the business rules; the right types (`timestamptz`, cents, `uuidv7()` when the ID is exposed).
- [ ] An index on every FK and on the columns used in policies and filters.
- [ ] A destructive change in expand/contract, with a recent backup noted in the spec.
- [ ] Generated types updated (`supabase gen types` or equivalent) if the schema changed.

## Reviewer
`data-reviewer`. Policies and authorization also go through the `security-reviewer`. New personal data: `privacy-reviewer`.
