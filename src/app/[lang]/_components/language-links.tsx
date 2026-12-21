import {
  LANGUAGE_NAMES,
  LANGUAGE_TAGS,
  LOCALES,
  LOCALE_PATHS,
  type Locale,
} from "@/lib/locales";

export function LanguageLinks({ current }: Readonly<{ current: Locale }>) {
  return LOCALES.filter((locale) => locale !== current).map((locale) => (
    <a
      key={locale}
      href={LOCALE_PATHS[locale]}
      lang={LANGUAGE_TAGS[locale]}
      hrefLang={LANGUAGE_TAGS[locale]}
      className="inline-flex min-h-11 items-center rounded-lg px-1 font-medium underline-offset-4 hover:underline"
    >
      {LANGUAGE_NAMES[locale]}
    </a>
  ));
}
