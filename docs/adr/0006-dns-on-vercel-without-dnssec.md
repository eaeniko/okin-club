# 0006 DNS of okin.club stays on Vercel, without DNSSEC, until there is a login or a payment

- Status: accepted
- Date: 2026-12-21
- Related spec: none (trail item F2.1, before F2.9)
- Supersedes: none
- Review on: before the central login (Okin ID) or any payment goes live on `okin.club` or one of its
  subdomains, or when Vercel DNS starts to support DNSSEC

## Context and problem
The `okin.club` DNS is on Vercel's nameservers. DNSSEC is a signature on the DNS answers: with it, a
resolver can tell a forged answer, which could send visitors to another server, from the real one. Vercel's
nameservers do not offer it. Should the DNS move to a provider that does?

## Decision drivers
- What the domain protects today: public pages, with no login, payment or form, and the owner's email.
- The risk of the move: seven project domains and the email records (MX, SPF, DKIM, DMARC) would be copied by
  hand, and a missing one takes an app or the email down.
- Little to operate for one person.

## Options considered
- Keep the DNS on Vercel, without DNSSEC
- Move the DNS to Cloudflare (DNS only, no proxy) or to the registrar, with DNSSEC on

## Decision
Chosen option: "keep the DNS on Vercel, without DNSSEC", because the site has nothing worth a forged answer
today, and HTTPS already makes a fake site need a valid certificate for the domain too.

### Rejected alternatives (don't reopen without a new fact)
- Moving now: the knowledge base prefers the DNS outside Vercel, and that weighs more once there are
  passwords or money. Until then, the chance of breaking an app or the email costs more than it protects.
- Paying for Vercel Pro to get DNSSEC: no source found says that any plan has it (2026-12-21).

### Consequences
- Good, because nothing changes, and a new subdomain keeps getting its record by itself.
- Bad, because a forged DNS answer is not detected, for the website or for the email records.
- Bad, because the DNS stays tied to the hosting: changing the hosting later also means moving the DNS.
- The CAA record (which authorities may issue a certificate for the domain) allows three: Let's Encrypt, Google
  (`pki.goog`) and Sectigo. They seem to be Vercel's defaults (not verified). Left as they are: narrowing the
  list could stop a certificate from renewing.
- When to revisit: the two triggers in "Review on". The move starts with a list of every record, tested on the
  new provider before the nameservers change.

### Confirmation
Checked with public resolvers on 2026-12-21: `NS` → Vercel, no `DS` record, `CAA` → the three above.

Sources, read on 2026-12-21 (community answers; no official page about DNSSEC per plan was found):
https://community.vercel.com/t/enabling-dnssec-for-domains-purchased-through-vercel/32427 and
https://community.vercel.com/t/how-to-enable-dnssec-for-your-domain-when-using-vercel-name-server/17968
