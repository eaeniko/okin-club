"use client";

import { useState } from "react";
import { useReaction } from "@/components/ui/reaction-layer";
import { ActionButton } from "../action-button";
import type { DemoProps } from "../demo-registry";
import { TitleResults } from "./title-results";
import { TitleSearch } from "./title-search";
import { TitleShelf } from "./title-shelf";
import {
  CATALOG,
  INITIAL_SHELF,
  searchTitles,
  toggleSaved,
  type Title,
} from "./tracker-state";
import { TRACKER_TEXTS } from "./tracker-texts";
import { useExampleSearch } from "./use-example-search";
import { useSettledText } from "./use-settled-text";

export default function TrackerDemo({ locale }: DemoProps) {
  const texts = TRACKER_TEXTS[locale];
  const react = useReaction();
  const { query, isTyping, stop, write, enterField } = useExampleSearch(
    texts.examples,
    texts.examples[1],
  );
  const [shelf, setShelf] = useState(INITIAL_SHELF);
  const [suggestedQuery, setSuggestedQuery] = useState("");

  const isBlank = query.trim() === "";
  const titles = searchTitles(CATALOG, query);
  const isMissing = !isBlank && titles.length === 0;
  const isSuggested = isMissing && query === suggestedQuery;
  const outcome = isMissing
    ? texts.notFound(query)
    : texts.found(titles.length);
  const announcement = useSettledText(isTyping || isBlank ? "" : outcome);

  function toggle({ id, kind, names }: Title, button: HTMLButtonElement) {
    const next = toggleSaved(shelf, id);
    setShelf(next);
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
    <div onFocus={stop} className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* The height of three results: the shelf below stays in place while the examples type. */}
      <div className="flex min-h-105 min-w-0 flex-col gap-4">
        <TitleSearch
          locale={locale}
          query={query}
          isTyping={isTyping}
          onWrite={write}
          onEnterField={enterField}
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
