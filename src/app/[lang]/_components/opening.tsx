import { Oki } from "@/components/ui/oki";
import type { Product } from "@/features/products/server/products";
import type { Dictionary } from "../dictionaries";
import { OkiCrew } from "./oki-crew";

function AppCard({
  product: { id, name },
  state,
}: Readonly<{ product: Product; state: string }>) {
  return (
    <a
      href={`#${id}`}
      data-app={id}
      className="product-light lift grid h-full items-center gap-x-4 gap-y-3 rounded-3xl border border-border bg-card p-4 transition-colors hover:border-product min-[19rem]:grid-cols-[auto_minmax(0,1fr)_auto] scene:grid-cols-[minmax(0,1fr)_auto] scene:gap-y-4"
    >
      <Oki costume={id} className="w-16 scene:w-22" />
      <span className="flex min-w-0 flex-col items-start gap-1.5 scene:col-span-2 scene:col-start-1 scene:row-start-2">
        <span className="font-brand text-lg font-extrabold">{name}</span>
        <span className="text-sm text-muted-foreground">{state}</span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-4 fill-none stroke-product-text max-[19rem]:hidden scene:self-start"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 2.5V13M3.5 8.5L8 13L12.5 8.5" />
      </svg>
    </a>
  );
}

type OpeningProps = Readonly<{ products: Product[]; texts: Dictionary }>;

export function Opening({ products, texts }: OpeningProps) {
  return (
    <section aria-labelledby="opening-title" className="flex flex-col gap-6">
      <h1
        id="opening-title"
        className="arrive-title max-w-232 font-brand text-display font-extrabold text-balance max-[19rem]:text-xl wrap-anywhere"
      >
        {texts.mainSentence}
      </h1>
      <p className="max-w-165 text-lg text-pretty text-muted-foreground">
        {texts.lead}
      </p>
      <noscript>
        <p className="rounded-2xl border border-brand-outline px-4 py-3">
          {texts.demosNeedScript}
        </p>
      </noscript>
      <OkiCrew callText={texts.callOkis}>
        <ul className="card-row-of-five mt-2 grid w-full gap-3">
          {products.map((product) => (
            <li key={product.id} className="arrive">
              <AppCard
                product={product}
                state={texts.apps.states[product.state]}
              />
            </li>
          ))}
        </ul>
      </OkiCrew>
    </section>
  );
}
