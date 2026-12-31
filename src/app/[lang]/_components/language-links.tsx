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
  current: Locale | null;
  page: SitePage;
  className: string;
}>;

// To the same page in the other languages. With null, for a page in none of them, to every language of the site.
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
      <Flag locale={locale} className="mr-2 h-3.5 max-[22rem]:hidden" />
      {LANGUAGE_NAMES[locale]}
    </a>
  ));
}
