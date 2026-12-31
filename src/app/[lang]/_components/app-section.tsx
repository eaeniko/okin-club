import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import { SectionTitle } from "@/components/ui/section-title";
import type { Product } from "@/features/products/server/products";
import type { Locale } from "@/lib/locales";
import type { Dictionary } from "../dictionaries";
import { Showcase } from "./showcase";
import { SideObjects } from "./side-objects";

type AppSectionProps = Readonly<{
  product: Product;
  locale: Locale;
  texts: Dictionary["apps"];
  demoNote?: string;
  // As in opening.tsx.
  renderText?: (text: string) => ReactNode;
}>;

// Side by side on a wide screen, and every second section swaps the sides.
export function AppSection({
  product,
  locale,
  texts,
  demoNote,
  renderText = String,
}: AppSectionProps) {
  const { id, name, state, sentence, audience, href } = product;
  const titleId = `${id}-title`;

  return (
    <section
      id={id}
      data-app={id}
      aria-labelledby={titleId}
      className="product-light relative flex flex-col gap-7 rounded-4xl border border-border bg-card p-4 even:[--light-x:15%] min-[24rem]:p-5 scene:p-9 lg:flex-row lg:items-center lg:gap-10 lg:even:flex-row-reverse"
    >
      <div className="flex flex-col items-start gap-4 lg:w-88 lg:flex-none">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Oki costume={id} className="scroll-oki w-20 flex-none scene:w-28" />
          <div className="flex flex-col items-start gap-2">
            <SectionTitle id={titleId}>{name}</SectionTitle>
            <p className="rounded-full bg-secondary px-3 py-1 text-sm font-medium">
              {texts.states[state]}
            </p>
          </div>
        </div>
        <p className="text-xl font-semibold text-pretty">
          {renderText(sentence)}
        </p>
        <p className="text-pretty text-muted-foreground">
          {texts.audienceLabel}: <span>{renderText(audience)}</span>
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={`#try-${id}`}
            className="inline-flex min-h-12 items-center press rounded-full bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
          >
            {texts.tryApp.replace("{app}", name)}
          </a>
          {demoNote !== undefined && (
            <p className="text-sm text-muted-foreground">{demoNote}</p>
          )}
          {href !== undefined && (
            <a
              href={href}
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              {new URL(href).host}
            </a>
          )}
          {/* The room of the things on the window, minus the space between this row and it. Where it does not fit beside
              the button, it goes to a line of its own and takes the window down. */}
          <span className="h-15 w-23 min-[24rem]:w-34 lg:hidden" />
        </div>
      </div>
      <Showcase
        app={id}
        appName={name}
        linkText={texts.openDemo.replace("{app}", name)}
        locale={locale}
      />
      <SideObjects app={id} />
    </section>
  );
}
