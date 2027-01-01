import type { DemoProps } from "../demo-registry";
import { TitleCover } from "./title-cover";
import type { Shelf, Title } from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";

type TitleResultsProps = DemoProps &
  Readonly<{
    titles: readonly Title[];
    shelf: Shelf;
    onToggle: (title: Title, button: HTMLButtonElement) => void;
  }>;

export function TitleResults({
  locale,
  titles,
  shelf,
  onToggle,
}: TitleResultsProps) {
  const texts = TRACKER_TEXTS[locale];

  return (
    <ul className="flex flex-col gap-2">
      {titles.map((title) => {
        const { id, kind, names } = title;
        const isSaved = shelf.includes(id);
        const fullName = `${names[locale]} (${texts.kinds[kind]})`;
        return (
          <li
            key={id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3"
          >
            <TitleCover title={title} className="h-16 w-11 rounded-lg" />
            <p className="flex min-w-24 flex-1 flex-col">
              <span className="text-sm font-semibold text-product-text">
                {texts.kinds[kind]}
              </span>
              <span className="leading-snug font-medium">{names[locale]}</span>
            </p>
            <button
              type="button"
              onClick={({ currentTarget }) => {
                onToggle(title, currentTarget);
              }}
              className={`relative min-h-11 cursor-pointer rounded-full border px-5 font-semibold transition-colors ${
                isSaved
                  ? "border-product-button bg-product-button text-on-product"
                  : "border-brand-outline hover:border-foreground"
              }`}
            >
              {isSaved ? texts.saved : texts.save}{" "}
              <span className="sr-only">
                {isSaved ? texts.takeOff(fullName) : fullName}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
