import { pagePath, type Locale, type SitePage } from "@/lib/locales";
import type { Dictionary } from "../dictionaries";
import { HEADER_LINK, HeaderFrame } from "./header-frame";
import { LanguageSelector } from "./language-selector";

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
      roadmap={
        <a
          href={pagePath(locale, "roadmap")}
          aria-current={page === "roadmap" ? "page" : undefined}
          className={`${HEADER_LINK} aria-[current=page]:underline`}
        >
          {texts.roadmap}
        </a>
      }
      languages={
        <LanguageSelector current={locale} page={page} label={texts.language} />
      }
    />
  );
}
