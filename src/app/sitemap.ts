import type { MetadataRoute } from "next";
import { LANGUAGE_ALTERNATES, LOCALES, LOCALE_URLS } from "@/lib/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.map((locale) => ({
    url: LOCALE_URLS[locale],
    alternates: { languages: LANGUAGE_ALTERNATES },
  }));
}
