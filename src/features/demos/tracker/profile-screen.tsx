import type { DemoProps } from "../demo-registry";
import { TOP_TITLES } from "./diary-state";
import { DIARY_TEXTS } from "./diary-texts";
import { TitleCover } from "./title-cover";
import { findTitle } from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";

export function ProfileScreen({ locale }: DemoProps) {
  const texts = DIARY_TEXTS[locale];

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h3 className="text-xl font-semibold">{texts.topTitle}</h3>
        <p className="text-muted-foreground">{texts.topHint}</p>
      </div>
      <ol className="grid grid-cols-2 gap-4 max-[19rem]:grid-cols-1 lg:grid-cols-4">
        {TOP_TITLES.map((id, index) => {
          const title = findTitle(id);
          return (
            <li key={id} className="lift flex flex-col gap-2">
              <TitleCover
                title={title}
                className="aspect-2/3 w-full rounded-2xl"
              />
              <p className="flex items-baseline gap-3">
                <span className="font-brand text-3xl font-extrabold text-product-text">
                  {index + 1}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="leading-snug font-semibold">
                    {title.names[locale]}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {TRACKER_TEXTS[locale].kinds[title.kind]}
                  </span>
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
