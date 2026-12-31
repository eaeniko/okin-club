import { pagePath, type Locale, type SitePage } from "@/lib/locales";
import type { Dictionary } from "../dictionaries";
import { HEADER_LINK, HeaderFrame } from "./header-frame";
import { LanguageLinks } from "./language-links";

type SiteHeaderProps = Readonly<{
  locale: Locale;
  page: SitePage;
  texts: Dictionary["header"];
}>;

export function SiteHeader({ locale, page, texts }: SiteHeaderProps) {
  return (
    <HeaderFrame
      homePath={pagePath(locale, "home")}
      navigationLabel={texts.navigation}
    >
      <a
        href={pagePath(locale, "roadmap")}
        aria-current={page === "roadmap" ? "page" : undefined}
        className={`${HEADER_LINK} aria-[current=page]:underline`}
      >
        {texts.roadmap}
      </a>
      <span aria-hidden="true" className="h-5 w-px bg-brand-outline" />
      <LanguageLinks current={locale} page={page} className={HEADER_LINK} />
    </HeaderFrame>
  );
}
