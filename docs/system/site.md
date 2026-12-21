# Site (addresses, languages, look, headers)
Last updated: 2026-12-21 · Specs that changed this area: specs/001-under-construction

## What it does
okin.club shows one page, "Under construction", in English and in Portuguese: what Okin is in one sentence,
the four next apps with links to their subdomains, and six social links. Both pages are prerendered at build
time. The site collects nothing: no form, cookie, storage, analytics or environment variable.

## Addresses
| Address | Answer |
|---|---|
| `/` | English page, 200 (internally `/en`, by a rewrite) |
| `/pt` | Portuguese page, 200 |
| `/en` | 308 to `/` |
| `/pt-br`, in any letter case | 308 to `/pt` |
| `/sitemap.xml`, `/robots.txt` | generated at build time |
| `/ads.txt` | the file in `public/` (P-006) |
| `/link-preview.png` | the file in `public/`: the picture of a shared link |
| anything else, `/PT` included | 404 in both languages (`src/app/not-found.tsx`) |

## Rules
- The language comes only from the address. The browser's language, cookies and earlier visits never change it.
- `src/lib/locales.ts` is the one place with the site address, the languages, their paths and their tags. A
  new language is a line in each of its lists (`LANGUAGE_ALTERNATES` too: nothing warns if it is forgotten,
  and the page ships without its `hreflang`), a dictionary, its line in `dictionaries.ts`,
  `page-metadata.ts` and `not-found.tsx`, and a redirect if it has a common variant.
- Redirects in `next.config.ts` ignore letter case: a rule for `/PT` would redirect `/pt` to itself.
- Texts live in `src/app/[lang]/dictionaries/` (the 404's in `src/app/not-found.tsx`), app and social
  addresses in `src/app/[lang]/links.ts`.
- **Motion** is CSS only (`src/app/motion.css`): one glance when the page opens, then a blink every 3 seconds.
  "Pause animation" is a checkbox read by the CSS, so it works with JavaScript off; turning it off plays the
  glance once more. With "reduce motion" on in the system nothing moves and the control is hidden.
- **No code runs on a visit.** Inside `src/app/[lang]/` a Next.js image file (`opengraph-image.png`) would
  answer under any first segment and run on each request: images go in `public/` or in `src/app/`.
- **Response headers** (`src/lib/security-headers.ts`) go out on every address: Content Security Policy,
  `nosniff`, referrer and permissions policies. The policy blocks every outside origin and every `style`
  attribute, so all styles go in CSS files (Next.js's built-in 404 needs inline styles: that is why the site
  has its own). It still allows inline scripts, which Next.js needs in a static page (P-033).
  `Strict-Transport-Security` (HTTPS only) comes from Vercel, not from this code: checked on
  okin.club on 2026-12-20.

## Who can do what
| Action | Anonymous | Logged-in user | Admin |
|---|---|---|---|
| View the pages and the text files | yes | not applicable, no login | not applicable |

## Tests
- `pnpm test`: dictionaries and headers. `pnpm build && pnpm test:e2e`: addresses, content, motion,
  accessibility, search and headers in Chromium against the production build, also in CI.
- Not covered: Safari and Firefox, and a real screen reader (P-036).
