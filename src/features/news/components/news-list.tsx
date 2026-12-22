import { SectionTitle } from "@/components/ui/section-title";
import { LANGUAGE_TAGS, type Locale } from "@/lib/locales";
import type { NewsItem } from "../server/news";

const TITLE_ID = "news-title";

// The file has a day with no hour, read as midnight in UTC: in another time zone it could be the day
// before.
function formatDay(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LANGUAGE_TAGS[locale], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

type NewsListProps = Readonly<{
  title: string;
  locale: Locale;
  items: NewsItem[];
}>;

export function NewsList({ title, locale, items }: NewsListProps) {
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-1 flex-col gap-4 rounded-3xl border border-border bg-card p-6"
    >
      <SectionTitle id={TITLE_ID}>{title}</SectionTitle>
      {items.map((item) => (
        <article key={`${item.date}: ${item.title}`}>
          <time dateTime={item.date} className="text-sm text-muted-foreground">
            {formatDay(item.date, locale)}
          </time>
          <p className="text-lg text-pretty">{item.title}</p>
        </article>
      ))}
    </section>
  );
}
