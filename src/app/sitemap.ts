import type { MetadataRoute } from "next";
import {
  languageAlternates,
  LOCALES,
  pageUrl,
  SITE_PAGES,
  THAI_LANDING,
} from "@/lib/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  const languagePages = SITE_PAGES.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: pageUrl(locale, page),
      alternates: { languages: languageAlternates(page) },
    })),
  );
  return [
    ...languagePages,
    {
      url: THAI_LANDING.url,
      alternates: { languages: languageAlternates("home") },
    },
  ];
}
