import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { useSettledText } from "../use-settled-text";
import { TitleResults } from "./title-results";
import { TitleSearch } from "./title-search";
import { TitleShelf } from "./title-shelf";
import {
  CATALOG,
  searchTitles,
  toggleSaved,
  type Shelf,
  type Title,
} from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";
import { useExampleSearch } from "./use-example-search";

// A screen reader hears the result, not every letter.
const WRITING_PAUSE_MS = 700;

type SearchScreenProps = DemoProps &
  Readonly<{ shelf: Shelf; onShelfChange: (shelf: Shelf) => void }>;

export function SearchScreen({
  locale,
  shelf,
  onShelfChange,
}: SearchScreenProps) {
  const texts = TRACKER_TEXTS[locale];
  const react = useReaction();
  const search = useExampleSearch(texts.examples, texts.examples[1]);
  const { query, isUntouched } = search;
  const [suggestedQuery, setSuggestedQuery] = useState("");

  const isBlank = query.trim() === "";
  const titles = searchTitles(CATALOG, query);
  const isMissing = !isBlank && titles.length === 0;
  const isSuggested = isMissing && query === suggestedQuery;
  const outcome = isMissing
    ? texts.notFound(query.trim())
    : texts.found(titles.length, query.trim());
  const announcement = useSettledText(
    isUntouched || isBlank ? "" : outcome,
    WRITING_PAUSE_MS,
  );

  function toggle({ id, kind, names }: Title, button: HTMLButtonElement) {
    const next = toggleSaved(shelf, id);
    onShelfChange(next);
    const name = `${names[locale]} (${texts.kinds[kind]})`;
    const isSaved = next.includes(id);
    react(button, {
      kind: isSaved ? "save" : "undo",
      gain: isSaved ? "+1" : "−1",
      message: isSaved
        ? texts.putOnShelf(name, next.length)
        : texts.leftShelf(name, next.length),
    });
  }

  function suggest(button: HTMLButtonElement) {
    setSuggestedQuery(query);
    react(button, {
      kind: "save",
      gain: texts.suggestedGain,
      message: texts.thanks,
    });
  }

  return (
    <div onFocus={search.stop} className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* The height of three results: the shelf below stays in place while the examples type. */}
      <div className="flex min-h-105 min-w-0 flex-col gap-4">
        <TitleSearch
          locale={locale}
          query={query}
          isExample={search.isExample}
          isTyping={search.isTyping}
          onWrite={search.write}
          onEnterField={search.completeExample}
          onKeepExample={search.keepExample}
        />
        {isBlank && <p className="text-muted-foreground">{texts.hint}</p>}
        {titles.length > 0 && (
          <TitleResults
            locale={locale}
            titles={titles}
            shelf={shelf}
            onToggle={toggle}
          />
        )}
        {isMissing && (
          <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-brand-outline p-4">
            <p className="wrap-anywhere">{outcome}</p>
            <ActionButton
              label={isSuggested ? texts.suggested : texts.suggest}
              subject={query}
              isOver={isSuggested}
              onAct={suggest}
            />
            {isSuggested && <p>{texts.thanks}</p>}
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>
      <TitleShelf locale={locale} shelf={shelf} />
    </div>
  );
}
