import { Oki } from "@/components/ui/oki";
import type { Product } from "@/features/products/server/products";

type OpeningPicksProps = Readonly<{ products: Product[]; legend: string }>;

// One button per app. In Anime the line around the chosen one is the time left.
export function OpeningPicks({ products, legend }: OpeningPicksProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="grid grid-cols-5 gap-1.5 max-[19rem]:grid-cols-3 scene:gap-2.5">
        {products.map(({ id, name }, order) => (
          <label
            key={id}
            className="group relative flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-[1.25rem] bg-background px-1 text-foreground transition-colors hover:bg-secondary has-checked:bg-secondary scene:min-h-16 lg:justify-start lg:px-3"
          >
            <input
              type="radio"
              name="opening-app"
              value={id}
              defaultChecked={order === 0}
              // Firefox would bring the old choice back on a reload.
              autoComplete="off"
              className="opening-pick peer absolute inset-0 cursor-pointer appearance-none rounded-[1.25rem]"
            />
            <Oki
              costume={id}
              className="pointer-events-none relative w-10 flex-none"
            />
            <span className="pointer-events-none relative rounded-full font-semibold peer-checked:forced-selected max-scene:sr-only">
              {name}
            </span>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-[1.5px] hidden size-[calc(100%-3px)] overflow-visible fill-none peer-checked:block"
              strokeWidth="3"
            >
              <rect
                width="100%"
                height="100%"
                rx="18.5"
                className="stroke-brand-outline"
              />
              <rect
                width="100%"
                height="100%"
                rx="18.5"
                pathLength="1"
                strokeDasharray="1"
                className="opening-timer stroke-foreground forced-colors:stroke-[Highlight]"
              />
            </svg>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
