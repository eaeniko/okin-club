import type { DemoProps } from "../demo-registry";
import { TitleCover } from "./title-cover";
import { findTitle, type Shelf } from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";

type TitleShelfProps = DemoProps & Readonly<{ shelf: Shelf }>;

export function TitleShelf({ locale, shelf }: TitleShelfProps) {
  const texts = TRACKER_TEXTS[locale];

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <h3 className="flex items-center gap-3 text-xl font-semibold">
        <span>{texts.shelf}</span>{" "}
        <span className="rounded-full bg-secondary px-3 py-0.5 text-base">
          {shelf.length}
        </span>
      </h3>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-y-5">
        {shelf.map((titleId) => {
          const title = findTitle(titleId);
          return (
            <li
              key={titleId}
              className="flex items-end justify-center border-b-6 border-secondary px-1.5"
            >
              <TitleCover
                title={title}
                className="min-h-42 w-full max-w-30 rounded-t-lg text-sm"
              >
                {title.names[locale]}
              </TitleCover>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
