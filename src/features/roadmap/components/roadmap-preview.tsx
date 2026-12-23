import { SectionTitle } from "@/components/ui/section-title";
import type { RoadmapItem } from "../server/roadmap";
import { RoadmapItemCard, type ProductNames } from "./roadmap-item-card";

const TITLE_ID = "roadmap-title";

type RoadmapPreviewProps = Readonly<{
  items: RoadmapItem[];
  productNames: ProductNames;
  texts: { title: string; states: { doing: string }; seeAll: string };
  href: string;
}>;

// Only what is being made now: the rest is on the roadmap page.
export function RoadmapPreview({
  items,
  productNames,
  texts,
  href,
}: RoadmapPreviewProps) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col items-start gap-4"
    >
      <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      <h3 className="text-lg font-semibold">{texts.states.doing}</h3>
      <ul className="grid w-full gap-x-10 gap-y-6 lg:grid-cols-2">
        {items.map((item) => (
          <RoadmapItemCard
            key={`${item.app}: ${item.title}`}
            item={item}
            productNames={productNames}
            look="ground"
          />
        ))}
      </ul>
      <a
        href={href}
        className="press inline-flex min-h-12 items-center rounded-full bg-secondary px-6 font-semibold hover:bg-foreground hover:text-background"
      >
        {texts.seeAll}
      </a>
    </section>
  );
}
