import { SectionTitle } from "@/components/ui/section-title";
import type { RoadmapGroup } from "../server/roadmap";

const TITLE_ID = "roadmap-title";
// "okin" in the file is the site itself, which is not one of the products.
const SITE_NAME = "Okin";

type RoadmapListProps = Readonly<{
  groups: RoadmapGroup[];
  productNames: Partial<Record<RoadmapGroup["items"][number]["app"], string>>;
  texts: { title: string; states: Record<RoadmapGroup["state"], string> };
}>;

export function RoadmapList({ groups, productNames, texts }: RoadmapListProps) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      <div className="mt-2 grid gap-3 lg:auto-cols-fr lg:grid-flow-col">
        {groups
          .filter(({ items }) => items.length > 0)
          .map(({ state, items }) => (
            <div
              key={state}
              className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6"
            >
              <h3 className="text-lg font-semibold">{texts.states[state]}</h3>
              <ul className="flex flex-col gap-3">
                {items.map(({ app, title }) => (
                  <li key={`${app}: ${title}`} data-app={app}>
                    <span className="block text-sm font-semibold text-product-text">
                      {productNames[app] ?? SITE_NAME}
                    </span>
                    <span className="text-pretty text-muted-foreground">
                      {title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </section>
  );
}
