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
export const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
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

type PageAddress = Readonly<{
  url: string;
  languages: Record<string, string>;
  cover: string;
  openGraphLocale: string;
  alternateLocale: string[];
}>;

export function buildPageMetadata(
  { url, languages, cover, openGraphLocale, alternateLocale }: PageAddress,
  { title, description, coverAlt }: PageTexts,
): Metadata {
  const picture = {
    url: cover,
    type: "image/png",
    ...COVER_SIZE,
    alt: coverAlt,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      siteName: "Okin Club",
      title,
      description,
      url,
      locale: openGraphLocale,
      alternateLocale,
      images: [picture],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [picture],
    },
  };
}

export function pageMetadata(
  locale: Locale,
  page: SitePage,
  texts: PageTexts,
): Metadata {
  return buildPageMetadata(
    {
      url: pageUrl(locale, page),
      languages: languageAlternates(page),
      cover: `/link-cover-${locale}.png`,
      openGraphLocale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map(
        (other) => OPEN_GRAPH_LOCALES[other],
      ),
    },
    texts,
  );
}
