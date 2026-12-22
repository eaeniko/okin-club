import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import type { RoadmapItem } from "../server/roadmap";

export type ProductNames = Partial<Record<RoadmapItem["app"], string>>;

// "okin" in the file is the site itself, which is not one of the products.
const SITE_NAME = "Okin";

type RoadmapItemCardProps = Readonly<{
  item: RoadmapItem;
  productNames: ProductNames;
  children?: ReactNode;
}>;

export function RoadmapItemCard({
  item: { app, title, detail },
  productNames,
  children,
}: RoadmapItemCardProps) {
  return (
    <li
      data-app={app}
      className="flex items-start gap-4 rounded-3xl border border-border bg-card p-5"
    >
      <Oki
        costume={app === "okin" ? "base" : app}
        className="w-14 flex-none max-[19rem]:hidden"
      />
      <div className="flex min-w-0 flex-col items-start gap-1">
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
