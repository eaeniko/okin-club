import type { DemoProps } from "../demo-registry";
import { TitleCover } from "./title-cover";
import { CATALOG, type Shelf } from "./tracker-state";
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
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-y-5">
        {shelf.map((titleId) => {
          const title = CATALOG.find(({ id }) => id === titleId);
          return (
            title && (
              <li key={titleId} className="flex flex-col">
                <span className="flex justify-center border-b-6 border-secondary px-2">
                  <TitleCover
                    kind={title.kind}
                    className="h-28 w-full max-w-22 rounded-t-lg"
                  />
                </span>
                <span className="px-2 pt-2 text-center text-xs leading-snug text-muted-foreground">
                  {title.names[locale]}
                </span>
              </li>
            )
          );
        })}
      </ul>
    </section>
  );
}
