import {
  LANGUAGE_NAMES,
  LANGUAGE_TAGS,
  LOCALES,
  pagePath,
  type Locale,
  type SitePage,
} from "@/lib/locales";
import { Flag } from "./flag";

type LanguageLinksProps = Readonly<{
  current: Locale;
  page: SitePage;
  className: string;
}>;

// To the same page in the other languages.
export function LanguageLinks({
  current,
  page,
  className,
}: LanguageLinksProps) {
  return LOCALES.filter((locale) => locale !== current).map((locale) => (
    <a
      key={locale}
      href={pagePath(locale, page)}
      lang={LANGUAGE_TAGS[locale]}
      hrefLang={LANGUAGE_TAGS[locale]}
      className={className}
    >
      <Flag locale={locale} className="mr-2 h-3.5 max-[24rem]:hidden" />
      {LANGUAGE_NAMES[locale]}
    </a>
  ));
}
