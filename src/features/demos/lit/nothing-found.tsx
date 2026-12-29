import type { DemoProps } from "../demo-registry";
import { TODAY_TEXTS } from "./today-texts";

type NothingFoundProps = DemoProps & Readonly<{ onClear: () => void }>;

// What takes the place of a list when its search finds nothing.
export function NothingFound({ locale, onClear }: NothingFoundProps) {
  const { nothing, clearAll } = TODAY_TEXTS[locale].search;
  return (
    <div className="flex flex-col items-start gap-3">
      <h4 className="font-semibold">{nothing}</h4>
      <button
        type="button"
        onClick={onClear}
        className="relative min-h-11 cursor-pointer rounded-xl bg-secondary px-4 font-medium transition-colors hover:bg-foreground hover:text-background"
      >
        {clearAll}
      </button>
    </div>
  );
}
