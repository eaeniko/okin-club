import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { BadDayPicture } from "./bad-day-picture";

type OwnPaceProps = Readonly<{ texts: Dictionary["ownPace"] }>;

const TITLE_ID = "own-pace-title";
const PACES = ["relaxed", "challenge"] as const;
const FIRST_PACE = "relaxed";
type Pace = (typeof PACES)[number];
const asksId = (pace: Pace) => `own-pace-${pace}-asks`;
const badDayId = (pace: Pace) => `own-pace-${pace}-bad-day`;

// No script: globals.css reads the class of the chosen radio, shows only the text of that pace and changes the picture.
export function OwnPace({ texts }: OwnPaceProps) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="own-pace grid items-center gap-x-16 gap-y-8 lg:grid-cols-2"
    >
      <div className="flex flex-col items-start gap-4">
        <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
        <p className="max-w-140 text-lg text-pretty text-muted-foreground">
          {texts.lead}
        </p>
        <fieldset className="mt-2 min-w-0">
          <legend className="mb-2 font-medium">{texts.question}</legend>
          <div className="flex w-fit rounded-full bg-secondary px-1 text-sm max-[19rem]:text-xs">
            {PACES.map((pace) => (
              <label
                key={pace}
                className="group relative flex min-h-11 cursor-pointer items-center"
              >
                <input
                  type="radio"
                  name="own-pace"
                  value={pace}
                  defaultChecked={pace === FIRST_PACE}
                  // Firefox would bring the old choice back on a reload.
                  autoComplete="off"
                  aria-describedby={`${asksId(pace)} ${badDayId(pace)}`}
                  className={`pace-${pace} peer absolute inset-x-0 inset-y-1 cursor-pointer appearance-none rounded-full`}
                />
                <span className="relative rounded-full px-3 py-2 font-medium text-muted-foreground group-hover:text-foreground peer-checked:bg-foreground peer-checked:text-background peer-checked:forced-selected">
                  {texts.modes[pace].name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      {/* On a phone the picture is right under the two buttons, so the answer to a tap is always in view. */}
      <div className="flex justify-center lg:row-span-2">
        <BadDayPicture />
      </div>
      <div className="flex flex-col items-start gap-4 lg:self-start">
        <div className="pace-cards grid w-full max-w-140 gap-4">
          {PACES.map((pace) => (
            <div key={pace} className={`${pace}-card flex flex-col gap-2`}>
              <h3 className="text-lg font-semibold">
                {texts.modes[pace].name}
              </h3>
              <p id={asksId(pace)} className="text-pretty">
                {texts.modes[pace].asks}
              </p>
              <p className="mt-2 font-medium">{texts.badDayQuestion}</p>
              <p
                id={badDayId(pace)}
                className="text-pretty text-muted-foreground"
              >
                {texts.modes[pace].badDay}
              </p>
            </div>
          ))}
        </div>
        <a
          href="#try-lit"
          className="inline-flex min-h-11 items-center rounded-lg font-medium underline underline-offset-4 hover:no-underline"
        >
          {texts.demoLink}
        </a>
      </div>
    </section>
  );
}
