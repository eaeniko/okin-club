# Runbook: backup and restore

> A backup that was never restored is not a backup. **Test the restore every 3 months**, in a separate
> project, and write the date in the record below.
> The agent (Claude) has **no** access to the backups and no permission to delete snapshots.

## Where this project's backups live
Fill in:
- **Database:** <e.g. Supabase Pro, daily backup with 7 days of retention / PITR on>
- **Files (storage):** <where they live and how they are copied>
- **Copy outside the provider (encrypted):** <e.g. weekly `pg_dump`, encrypted before it leaves the machine (e.g. `age` or `gpg`), stored in another account's storage; the key lives in the password manager, never next to the copy>
- **Restore test of the outside copy:** every 3 months, restore that copy into a throwaway database and write the date in the record below (item F2.4)
- **Who can delete backups:** <only the owner, with MFA>

Watch out:
- **Supabase Free has no automatic backup to download**: export the data yourself regularly
  (`supabase db dump`; check the options in the docs before using it:
  <https://supabase.com/docs/reference/cli/supabase-db-dump>).
- **The database backup does not include the Storage files**: copy those separately.
- Keep at least one copy outside the account/project that can be deleted (a mistake, or the agent
  deleting the project, takes with it the backup that lives there).
- Supabase backup docs: <https://supabase.com/docs/guides/platform/backups>

## Restore
1. **Restore first into a separate project** (never straight over production).
2. Check the integrity: row counts of the main tables, the latest records, a test login.
3. Plan the window: on Supabase the project **is unreachable during the restore**, and the bigger the
   database, the longer it takes. Warn the users if it is in production.
4. Restore the Storage files separately.
5. Run the main e2e tests against the restored environment.
6. Only then switch production (or point the app to the restored database).

## If the loss came from an incident
- Leaked key: `docs/runbooks/leaked-key.md`. Exposed data: `docs/runbooks/data-incident.md`.
- Find the cause before restoring, or the problem comes back.

## Record of tests and restores
| Date | Rehearsal or real | From where (backup/date) | Time spent | Problems found |
|---|---|---|---|---|
| <YYYY-MM-DD> | rehearsal | | | |
