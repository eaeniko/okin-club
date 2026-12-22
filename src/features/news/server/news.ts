import "server-only";
import type { z } from "zod";
import newsFile from "../../../../content/news.json";
import type { Locale } from "@/lib/locales";
import { newsSchema } from "../schemas";

const LATEST_NEWS_LIMIT = 3;

export type NewsItem = { date: string; title: string };

// Read when the module loads: a wrong file breaks the build, not a visit.
const NEWS = newsSchema.parse(newsFile);

export function latestNews(
  entries: z.infer<typeof newsSchema>,
  locale: Locale,
): NewsItem[] {
  // Dates are YYYY-MM-DD, so the order of the text is the order of time.
  return entries
    .toSorted((first, second) => second.date.localeCompare(first.date))
    .slice(0, LATEST_NEWS_LIMIT)
    .map(({ date, title }) => ({ date, title: title[locale] }));
}

export function getLatestNews(locale: Locale): NewsItem[] {
  return latestNews(NEWS, locale);
}
