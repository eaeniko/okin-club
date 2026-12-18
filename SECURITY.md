# Security policy

## How to report a vulnerability
Found a security flaw? **Don't open a public issue.**

- Use the **"Report a vulnerability"** button in this repository's **Security** tab (Private vulnerability reporting), or
- write to **<security@YOURDOMAIN>**.

Tell us what you found, how to reproduce it and the impact you imagine. Don't access, change or delete other people's data to prove the flaw, and don't run tests that take the service down.

I answer within **7 days** with a first assessment. Fixes ship in the latest version; old versions get no fix.

## Supported versions
Only the latest published version (or the `main` branch, if the project has no versions).

## What this project already does
- Looks for secrets before each commit (gitleaks) and again in CI, over the whole history.
- Audits dependencies (`pnpm audit`), runs static analysis (Semgrep) and checks the workflows (actionlint and zizmor) on every PR.
- Waits 3 days before installing new package versions and blocks install scripts (`pnpm-workspace.yaml`).
- Pins every GitHub Action by its commit SHA.

<!--
Notes for the owner (delete when publishing):
- In a PUBLIC repo, turn on Settings → Code security → "Private vulnerability reporting".
  In a private repo the button only shows up for people who already have access: keep the email as the channel.
- Site online? Also publish /.well-known/security.txt (RFC 9116) with Contact and Expires (less than 1 year).
- Incident: follow docs/runbooks/.
-->
