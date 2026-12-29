import type { Locale } from "@/lib/locales";
import { MagnifyingGlass } from "./magnifying-glass";
import { TitleCover } from "./title-cover";
import { CATALOG, INITIAL_SHELF, searchTitles } from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";

export function TrackerShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = TRACKER_TEXTS[locale];
  const [, search] = texts.examples;
  const shelf = CATALOG.filter(({ id }) => INITIAL_SHELF.includes(id));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-2xl border border-product px-3 py-3 text-base">
        <MagnifyingGlass className="flex-none" />
        {search}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
        {texts.tryLabel}
        {texts.examples.map((example) => (
          <span
            key={example}
            className="rounded-full border border-border px-3 py-1"
          >
            {example}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {searchTitles(CATALOG, search).map((title) => {
          const { id, kind, names } = title;
          const isSaved = INITIAL_SHELF.includes(id);
          return (
            <div
              key={id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-2.5"
            >
              <TitleCover title={title} className="h-13 w-9 rounded-lg" />
              <span className="flex min-w-24 flex-1 flex-col">
                <span className="text-xs font-semibold text-product-text">
                  {texts.kinds[kind]}
                </span>
                <span className="leading-snug font-medium">
                  {names[locale]}
                </span>
              </span>
              <span
                className={`rounded-full border px-3 py-1.5 font-semibold ${
                  isSaved
                    ? "border-product-button bg-product-button text-on-product"
                    : "border-brand-outline"
                }`}
              >
                {isSaved ? texts.saved : texts.save}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-semibold">{texts.shelf}</span>
        <span className="flex gap-2 border-b-4 border-secondary px-2">
          {shelf.map((title) => (
            <TitleCover
              key={title.id}
              title={title}
              className="h-20 w-13 min-w-0 rounded-t-lg"
            />
          ))}
        </span>
      </div>
    </div>
  );
}
