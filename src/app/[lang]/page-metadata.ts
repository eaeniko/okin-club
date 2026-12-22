import type { Metadata } from "next";
import {
  LANGUAGE_ALTERNATES,
  LOCALES,
  LOCALE_URLS,
  SITE_URL,
  type Locale,
} from "@/lib/locales";
import type { Dictionary } from "./dictionaries";

// Open Graph writes language and country with an underscore and always asks for the country.
const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
};

// A screenshot of a page made with the site's fonts and Okis: a new main sentence needs new pictures.
// Plain files in public/, not Next.js's opengraph-image file: in this folder that one would answer
// under any first segment (/xx/opengraph-image.png), running code on every visit.
const COVER_SIZE = { width: 1200, height: 630 };

export function pageMetadata(
  locale: Locale,
  { pageTitle: title, pageDescription: description, coverAlt }: Dictionary,
): Metadata {
  const cover = {
    url: `/link-cover-${locale}.png`,
    type: "image/png",
    ...COVER_SIZE,
    alt: coverAlt,
  };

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
      images: [cover],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [cover],
    },
  };
}
