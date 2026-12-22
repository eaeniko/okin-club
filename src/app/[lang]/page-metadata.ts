import type { Metadata } from "next";
import {
  languageAlternates,
  LOCALES,
  pageUrl,
  SITE_URL,
  type Locale,
  type SitePage,
} from "@/lib/locales";

// Open Graph writes language and country with an underscore and always asks for the country.
const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  pt: "pt_BR",
};

// A screenshot of a page made with the site's fonts and Okis: a new main sentence needs new pictures.
// Plain files in public/, not Next.js's opengraph-image file: in this folder that one would answer
// under any first segment (/xx/opengraph-image.png), running code on every visit.
const COVER_SIZE = { width: 1200, height: 630 };

type PageTexts = Readonly<{
  title: string;
  description: string;
  coverAlt: string;
}>;

export function pageMetadata(
  locale: Locale,
  page: SitePage,
  { title, description, coverAlt }: PageTexts,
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
      canonical: pageUrl(locale, page),
      languages: languageAlternates(page),
    },
    openGraph: {
      type: "website",
      siteName: "Okin Club",
      title,
      description,
      url: pageUrl(locale, page),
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
