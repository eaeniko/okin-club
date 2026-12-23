import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import type { RoadmapItem } from "../server/roadmap";

export type ProductNames = Partial<Record<RoadmapItem["app"], string>>;

// "okin" in the file is the site itself, which is not one of the products.
const SITE_NAME = "Okin";

// "ground": no box, and the Oki stands on a line, larger.
const LOOKS = {
  card: {
    item: "items-start rounded-3xl border border-border bg-card p-5",
    oki: "w-14",
    text: "",
  },
  ground: {
    item: "items-end border-b-2 border-dashed border-brand-outline",
    oki: "scroll-hop w-20 scene:w-28",
    text: "self-center py-4",
  },
};

type RoadmapItemCardProps = Readonly<{
  item: RoadmapItem;
  productNames: ProductNames;
  look: keyof typeof LOOKS;
  children?: ReactNode;
}>;

export function RoadmapItemCard({
  item: { app, title, detail },
  productNames,
  look,
  children,
}: RoadmapItemCardProps) {
  return (
    <li data-app={app} className={`flex gap-4 ${LOOKS[look].item}`}>
      <Oki
        costume={app === "okin" ? "base" : app}
        className={`${LOOKS[look].oki} flex-none max-[19rem]:hidden`}
      />
      <div
        className={`flex min-w-0 flex-col items-start gap-1 ${LOOKS[look].text}`}
      >
        <p className="text-sm font-semibold text-product-text">
          {productNames[app] ?? SITE_NAME}
        </p>
        <p className="text-lg leading-snug font-semibold text-pretty">
          {title}
        </p>
        <p className="text-pretty text-muted-foreground">{detail}</p>
        {children}
      </div>
    </li>
  );
}
