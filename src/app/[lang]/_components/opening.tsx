import { Oki } from "@/components/ui/oki";
import type { Product } from "@/features/products/server/products";
import { DRAWING_ORDERS } from "@/lib/drawing-files";
import type { Dictionary } from "../dictionaries";
import { AppDrawing } from "./app-drawing";
import { OpeningPicks } from "./opening-picks";
import { OpeningTurns } from "./opening-turns";
import type { RenderText } from "./render-text";

type OpeningTexts = Pick<
  Dictionary,
  "mainSentence" | "opening" | "appStrip" | "apps" | "demosNeedScript"
>;
type OpeningProps = Readonly<{ products: Product[]; texts: OpeningTexts }>;

type PageOptions = Readonly<{
  demoNote?: string;
  renderText?: RenderText;
}>;

const TITLE_ID = "opening-title";
const WORD_REPEATS = [1, 2, 3, 4, 5, 6];
const BUTTON =
  "press inline-flex min-h-12 items-center rounded-full px-5 py-2 font-semibold scene:px-6 scene:min-h-13";

// The color of each app, that opens like a circle from its Oki, and the word of the app crossing behind it.
function Backdrop({ products, texts }: OpeningProps) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-1 isolate">
      {products.map(({ id }) => (
        <div
          key={id}
          data-app={id}
          className="opening-color absolute inset-0 grid items-center overflow-clip bg-product"
        >
          <p
            data-app={id}
            className="opening-part opening-word-run w-max font-brand text-[clamp(8rem,25cqw,25rem)] leading-none font-extrabold text-foreground/20"
          >
            {WORD_REPEATS.map((repeat) => (
              <span
                key={repeat}
                data-word={texts.appStrip[id]}
                className="pr-[0.4em] before:content-[attr(data-word)]"
              />
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}

// The sentence of the page is read once, whole. What the eye sees is the same sentence with a part of it changing.
function Title({ products, texts }: OpeningProps) {
  return (
    <>
      <h1 id={TITLE_ID} className="sr-only">
        {texts.mainSentence}
      </h1>
      <div
        aria-hidden="true"
        data-nosnippet
        className="font-brand text-[clamp(1.5rem,3vw,2.875rem)] leading-[var(--opening-leading,1.1)] font-extrabold text-balance max-[19rem]:text-xl"
      >
        {texts.opening.before}
        <span className="my-[0.14em] -ml-[0.16em] grid">
          {products.map(({ id }) => (
            <span
              key={id}
              data-app={id}
              className="opening-part opening-word size-fit rounded-[0.34em] bg-background px-[0.32em] pt-[0.1em] pb-[0.16em] text-product-text"
            >
              {texts.opening.parts[id]}
            </span>
          ))}
        </span>
        {texts.opening.after}
      </div>
    </>
  );
}

function AppPanel({
  product: { id, name, state, sentence },
  texts,
  demoNote,
  renderText = String,
}: Readonly<{ product: Product; texts: OpeningTexts }> & PageOptions) {
  return (
    <div
      data-app={id}
      className="opening-part opening-panel flex flex-col items-start gap-3 scene:gap-4"
    >
      <p className="-mb-2 scene:-mb-3">
        <span className="font-semibold">{name}</span>
        {" · "}
        <span>{texts.apps.states[state]}</span>
      </p>
      <p className="max-w-110 text-lg leading-snug font-medium text-pretty scene:text-xl">
        {renderText(sentence)}
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={`#try-${id}`}
          className={`${BUTTON} bg-foreground text-background`}
        >
          {texts.apps.tryApp.replace("{app}", name)}
        </a>
        {/* Read right after the button it is about, and drawn there too from 64rem. Below that the three do not fit in
            one line, and it goes under the two buttons. */}
        {demoNote !== undefined && (
          <p className="order-last w-full text-sm font-medium lg:order-none lg:w-auto">
            {demoNote}
          </p>
        )}
        <a
          href={`#${id}`}
          className={`${BUTTON} bg-background text-foreground`}
        >
          {texts.opening.learnMore}
          <span className="sr-only">
            {" "}
            {texts.opening.aboutApp.replace("{app}", name)}
          </span>
        </a>
      </div>
    </div>
  );
}

// On a phone it takes the height the rest leaves on the first screen, with the bars of the browser there.
function DressedOki({ products }: Pick<OpeningProps, "products">) {
  return (
    <div
      aria-hidden="true"
      className="opening-figure relative isolate grid w-[clamp(6.5rem,100svh-32.75rem,min(54cqw,31svh))] justify-self-center scene:w-[min(32cqw,56svh,35rem)]"
    >
      <div className="opening-shadow absolute -z-1 inset-x-[14%] -bottom-[1%] h-[7%] rounded-[50%] bg-background/25" />
      {products.map(({ id }) => (
        <div key={id} data-app={id} className="opening-part opening-oki">
          <Oki costume={id} className="opening-ink w-full" />
        </div>
      ))}
      {DRAWING_ORDERS.map((order) => (
        <div
          key={order}
          className="opening-depth absolute top-[6%] -left-[14%] grid w-1/4 last:top-auto last:-right-[13%] last:bottom-[14%] last:left-auto last:w-[29%] last:[--depth:2.25rem]"
        >
          {products.map(({ id }) => (
            <div key={id} data-app={id} className="opening-part opening-thing">
              <AppDrawing app={id} order={order} className="opening-drawing" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// The first screen: one app at a time, in its color. opening.css reads the chosen button and shows what is of that app.
// Its height, the screen less the header, is written again in src/app/th/thai.css: change both. The classes opening-stage,
// opening-figure and opening-foot have their rules there too, only for /th.
export function Opening({
  products,
  texts,
  demoNote,
  renderText,
}: OpeningProps & PageOptions) {
  return (
    <OpeningTurns
      holdText={texts.opening.hold}
      aria-labelledby={TITLE_ID}
      className="opening full-bleed relative isolate -mt-8 flex min-h-[min(calc(100svh-3.8rem),62rem)] flex-col overflow-clip text-background scene:-mt-12"
    >
      <Backdrop products={products} texts={texts} />
      <div className="opening-stage page-width grid flex-1 content-evenly items-center gap-x-10 gap-y-3 pt-4 scene:gap-y-5 scene:pt-7 scene:grid-cols-[1.25fr_1fr] scene:content-center">
        <div className="flex flex-col gap-3 scene:gap-6">
          <Title products={products} texts={texts} />
          <noscript>
            <p className="font-medium">{texts.demosNeedScript}</p>
          </noscript>
          <div className="grid">
            {products.map((product) => (
              <AppPanel
                key={product.id}
                product={product}
                texts={texts}
                demoNote={demoNote}
                renderText={renderText}
              />
            ))}
          </div>
        </div>
        <DressedOki products={products} />
      </div>
      {/* The room under the buttons is for the effects button, at the corner of the screen. */}
      <div className="opening-foot page-width pt-2 pb-19 scene:pt-5">
        <OpeningPicks products={products} legend={texts.opening.choose} />
      </div>
    </OpeningTurns>
  );
}
