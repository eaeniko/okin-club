import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import { SectionTitle } from "@/components/ui/section-title";
import { APP_IDS } from "@/lib/app-ids";
import type { Dictionary } from "../dictionaries";
import { OkiCrew } from "./oki-crew";

const TITLE_ID = "together-title";
// The band moves by half of its length and starts again: the two halves are the same.
const BAND_REPEATS = [1, 2, 3, 4];

// The five apps of the page above, now together on one band of moving words.
export function OkisTogether({
  texts,
  renderText = String,
}: Readonly<{
  texts: Pick<Dictionary, "together" | "appStrip">;
  // As in opening.tsx.
  renderText?: (text: string) => ReactNode;
}>) {
  const { title, text, callOkis } = texts.together;

  return (
    <section aria-labelledby={TITLE_ID} className="full-bleed">
      <OkiCrew
        callText={callOkis}
        intro={
          <>
            <SectionTitle id={TITLE_ID}>{title}</SectionTitle>
            <p className="max-w-165 text-lg text-pretty text-muted-foreground">
              {renderText(text)}
            </p>
          </>
        }
      >
        <div aria-hidden="true" className="together relative overflow-clip">
          {APP_IDS.map((app) => (
            <div key={app} className="together-oki absolute">
              <div className="together-hop">
                <Oki costume={app} className="w-full" />
              </div>
            </div>
          ))}
          <div className="together-band absolute overflow-clip font-brand leading-none font-extrabold">
            <p className="together-run flex w-max whitespace-nowrap">
              {BAND_REPEATS.map((repeat) =>
                APP_IDS.map((app) => (
                  <span
                    key={`${app}-${String(repeat)}`}
                    data-app={app}
                    className="bg-product-button px-[0.5em] py-[0.36em] text-on-product"
                  >
                    {texts.appStrip[app]}
                  </span>
                )),
              )}
            </p>
          </div>
        </div>
      </OkiCrew>
    </section>
  );
}
