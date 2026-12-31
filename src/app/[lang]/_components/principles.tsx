import type { ReactNode } from "react";
import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { PrincipleIcon } from "./principle-icons";

const TITLE_ID = "principles-title";

export function Principles({
  texts,
  renderText = String,
}: Readonly<{
  texts: Dictionary["principles"];
  // As in opening.tsx.
  renderText?: (text: string) => ReactNode;
}>) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-lg text-muted-foreground">{texts.opening}</p>
        <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      </div>
      <ul className="mt-2 flex flex-col">
        {texts.items.map(({ title, text }, order) => (
          <li
            key={title}
            className="border-b border-border py-5 last:border-none scene:py-7"
          >
            <div className="scroll-line flex items-center gap-4 max-[19rem]:flex-col max-[19rem]:items-start scene:gap-8">
              <PrincipleIcon order={order} />
              <div className="grid min-w-0 flex-1 gap-1 scene:grid-cols-2 scene:items-center scene:gap-8">
                <h3 className="text-xl leading-snug font-semibold text-balance scene:text-heading">
                  {renderText(title)}
                </h3>
                <p className="text-lg text-pretty text-muted-foreground">
                  {renderText(text)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
