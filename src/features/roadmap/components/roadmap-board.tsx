import type { RoadmapGroup, RoadmapState } from "../server/roadmap";
import { RoadmapItemCard, type ProductNames } from "./roadmap-item-card";

type RoadmapBoardProps = Readonly<{
  groups: RoadmapGroup[];
  productNames: ProductNames;
  homePath: string;
  texts: {
    states: Record<RoadmapState, string>;
    stateNotes: Record<RoadmapState, string>;
    tryDemo: string;
  };
}>;

export function RoadmapBoard({
  groups,
  productNames,
  homePath,
  texts,
}: RoadmapBoardProps) {
  return groups
    .filter(({ items }) => items.length > 0)
    .map(({ state, items }) => (
      <section
        key={state}
        aria-labelledby={`roadmap-${state}`}
        className="grid gap-4 border-t border-border pt-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10"
      >
        <div>
          <h2 id={`roadmap-${state}`} className="text-xl font-semibold">
            {texts.states[state]}
          </h2>
          <p className="text-muted-foreground">{texts.stateNotes[state]}</p>
        </div>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <RoadmapItemCard
              key={`${item.app}: ${item.title}`}
              item={item}
              productNames={productNames}
              look="card"
            >
              {item.app !== "okin" && (
                <a
                  href={`${homePath}#try-${item.app}`}
                  className="inline-flex min-h-11 items-center rounded-lg font-semibold text-product-text underline underline-offset-4"
                >
                  {texts.tryDemo}
                  <span className="sr-only">
                    {`: ${productNames[item.app] ?? ""}`}
                  </span>
                </a>
              )}
            </RoadmapItemCard>
          ))}
        </ul>
      </section>
    ));
}
