import type { MetadataRoute } from "next";
import {
  languageAlternates,
  LOCALES,
  pageUrl,
  SITE_PAGES,
} from "@/lib/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PAGES.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: pageUrl(locale, page),
      alternates: { languages: languageAlternates(page) },
    })),
  );
}
