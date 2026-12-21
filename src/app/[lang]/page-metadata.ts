import type { Metadata } from "next";
import {
  LANGUAGE_ALTERNATES,
  LOCALES,
  LOCALE_URLS,
  SITE_URL,
  type Locale,
} from "@/lib/locales";

// Open Graph writes language and country with an underscore and always asks for the country.
const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
};

// The preview image is the file beside this one: kept in src/app/, like the icons, it would be dropped,
// because this openGraph replaces everything an outer folder adds to it.
export function pageMetadata(
  locale: Locale,
  title: string,
  description: string,
): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: LOCALE_URLS[locale],
      languages: LANGUAGE_ALTERNATES,
    },
    openGraph: {
      type: "website",
      siteName: "Okin Club",
      title,
      description,
      url: LOCALE_URLS[locale],
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map(
        (other) => OPEN_GRAPH_LOCALES[other],
      ),
    },
    twitter: { card: "summary", title, description },
  };
}
