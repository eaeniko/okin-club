import { flushSync } from "react-dom";
import type { DemoProps } from "../demo-registry";
import { MagnifyingGlass } from "./magnifying-glass";
import { TRACKER_TEXTS } from "./tracker-texts";

const QUERY_MAX_LENGTH = 60;

type TitleSearchProps = DemoProps &
  Readonly<{
    query: string;
    isExample: boolean;
    isTyping: boolean;
    onWrite: (query: string) => void;
    onEnterField: () => void;
    onKeepExample: () => void;
  }>;

export function TitleSearch({
  locale,
  query,
  isExample,
  isTyping,
  onWrite,
  onEnterField,
  onKeepExample,
}: TitleSearchProps) {
  const texts = TRACKER_TEXTS[locale];

  return (
    <search className="flex flex-col gap-3">
      <div className="relative">
        <MagnifyingGlass className="absolute top-4.5 left-4" />
        <input
          // Not "search": there Esc only empties the field, and here it closes the demo (AC-7).
          type="text"
          aria-label={texts.fieldLabel}
          value={query}
          maxLength={QUERY_MAX_LENGTH}
          autoComplete="off"
          // Some browsers check the spelling online: what is typed here never leaves the page (AC-9).
          spellCheck={false}
          enterKeyHint="search"
          onFocus={({ currentTarget }) => {
            // The whole word has to be in the field before it is selected.
            flushSync(onEnterField);
            currentTarget.select();
          }}
          onMouseDown={(event) => {
            // The browser would put the cursor in the word, and Safari does it even after the click: the first
            // press only selects.
            if (!isExample) return;
            event.preventDefault();
            event.currentTarget.focus();
            event.currentTarget.select();
            onKeepExample();
          }}
          onChange={({ target }) => {
            onWrite(target.value);
          }}
          className="min-h-14 w-full rounded-2xl border border-product bg-card pr-4 pl-12 text-lg"
        />
        {isTyping && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 rounded-full bg-product/20 px-2.5 py-0.5 text-sm text-product-text max-[19rem]:hidden"
          >
            {texts.example}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{texts.tryLabel}</span>
        {texts.examples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              onWrite(example);
            }}
            className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 text-sm font-medium transition-colors hover:border-foreground"
          >
            {example}
          </button>
        ))}
      </div>
    </search>
  );
}
