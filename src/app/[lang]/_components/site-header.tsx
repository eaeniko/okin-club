import { pagePath, type Locale, type SitePage } from "@/lib/locales";
import type { Dictionary } from "../dictionaries";
import { LanguageLinks } from "./language-links";
import { Logo } from "./logo";

type SiteHeaderProps = Readonly<{
  locale: Locale;
  page: SitePage;
  texts: Dictionary["header"];
}>;

const LINK =
  "inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium underline-offset-4 hover:underline scene:text-base";

// One line that stays at the top. Below 19rem (a phone zoomed in) it breaks in two and scrolls away.
export function SiteHeader({ locale, page, texts }: SiteHeaderProps) {
  return (
    <>
      {/* Where "back to the top" takes the focus too, and not only the page. */}
      <span id="top" tabIndex={-1} className="absolute top-0 outline-none" />
      <header className="sticky top-0 z-10 border-b border-border bg-background max-[19rem]:static">
        <div className="page-width flex items-center justify-between gap-x-3 py-2 max-[19rem]:flex-wrap">
          <a
            href={pagePath(locale, "home")}
            className="inline-flex min-h-11 items-center rounded-lg"
          >
            <Logo />
          </a>
          <nav
            aria-label={texts.navigation}
            className="flex items-center gap-x-1 min-[24rem]:gap-x-3 scene:gap-x-6"
          >
            <a
              href={pagePath(locale, "roadmap")}
              aria-current={page === "roadmap" ? "page" : undefined}
              className={`${LINK} aria-[current=page]:underline`}
            >
              {texts.roadmap}
            </a>
            <span aria-hidden="true" className="h-5 w-px bg-brand-outline" />
            <LanguageLinks current={locale} page={page} className={LINK} />
          </nav>
        </div>
      </header>
    </>
  );
}
