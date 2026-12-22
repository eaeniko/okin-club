import type { Locale } from "@/lib/locales";
import { TRACKER_TEXTS } from "./tracker-texts";

const SEARCH = "witcher";
const RESULTS = [
  {
    kind: "book",
    title: "The Witcher: The Last Wish",
    cover: "bg-product/75",
    isSaved: true,
  },
  {
    kind: "game",
    title: "The Witcher 3",
    cover: "bg-product/50",
    isSaved: false,
  },
  {
    kind: "series",
    title: "The Witcher",
    cover: "bg-product/30",
    isSaved: false,
  },
] as const;
const SHELF_COVERS = [
  "bg-product/75",
  "bg-product/40",
  "bg-product",
  "bg-product/25",
  "bg-product/60",
];

function MagnifyingGlass() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-5 flex-none fill-none stroke-product-text"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M13 13L17.5 17.5" />
    </svg>
  );
}

export function TrackerShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = TRACKER_TEXTS[locale];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-2xl border border-product px-3 py-3 text-base">
        <MagnifyingGlass />
        {SEARCH}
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
        {RESULTS.map(({ kind, title, cover, isSaved }) => (
          <div
            key={kind}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-2.5"
          >
            <span className={`h-13 w-9 flex-none rounded-lg ${cover}`} />
            <span className="flex min-w-24 flex-1 flex-col">
              <span className="text-xs font-semibold text-product-text">
                {texts.kinds[kind]}
              </span>
              <span className="leading-snug font-medium">{title}</span>
            </span>
            <span
              className={`rounded-full border px-3 py-1.5 font-semibold ${
                isSaved
                  ? "border-product bg-product text-on-product"
                  : "border-brand-outline"
              }`}
            >
              {isSaved ? texts.saved : texts.save}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-semibold">{texts.shelf}</span>
        <span className="flex gap-2 border-b-4 border-secondary px-2">
          {SHELF_COVERS.map((cover) => (
            <span
              key={cover}
              className={`h-14 w-9 min-w-0 rounded-t-lg ${cover}`}
            />
          ))}
        </span>
      </div>
    </div>
  );
}
