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

// A plain file in public/, not Next.js's opengraph-image file: in this folder that one would answer
// under any first segment (/xx/opengraph-image.png), running code on every visit.
const PREVIEW_IMAGE_SIZE = 512;
const PREVIEW_IMAGE = {
  url: "/link-preview.png",
  type: "image/png",
  width: PREVIEW_IMAGE_SIZE,
  height: PREVIEW_IMAGE_SIZE,
  alt: "Okin Club",
};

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
      images: [PREVIEW_IMAGE],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [PREVIEW_IMAGE],
    },
  };
}
