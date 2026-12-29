"use client";

import type { RefObject } from "react";
import { useSettledText } from "./use-settled-text";

const QUERY_MAX_LENGTH = 60;
// Not at each letter: only when the person stops writing.
const QUIET_MS = 600;

type SearchFieldProps = Readonly<{
  label: string;
  clearText: string;
  query: string;
  onQuery: (query: string) => void;
  // How many it found, for a screen reader; empty without a search.
  found: string;
  // The caller may have another button that clears: the focus comes back here.
  fieldRef: RefObject<HTMLInputElement | null>;
}>;

// The search of a list, which filters it while the person writes.
export function SearchField({
  label,
  clearText,
  query,
  onQuery,
  found,
  fieldRef,
}: SearchFieldProps) {
  const settledFound = useSettledText(found, QUIET_MS);

  return (
    <search className="relative block">
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        strokeLinecap="round"
        className="pointer-events-none absolute top-3 left-3.5 size-5 @max-[19rem]/app:left-2 fill-none stroke-current stroke-[1.8] text-muted-foreground"
      >
        <circle cx="8.5" cy="8.5" r="5.5" />
        <path d="M13 13L17.5 17.5" />
      </svg>
      <input
        ref={fieldRef}
        // Not "search": there Esc empties the field in some browsers only, and each one draws an X of its own.
        type="text"
        aria-label={label}
        placeholder={label}
        value={query}
        maxLength={QUERY_MAX_LENGTH}
        autoComplete="off"
        // Some browsers check the spelling online: what is typed here never leaves the page.
        spellCheck={false}
        enterKeyHint="search"
        onChange={({ target }) => {
          onQuery(target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || query === "") return;
          // The browser would close the whole demo with the same key.
          event.preventDefault();
          onQuery("");
        }}
        className={`min-h-11 w-full rounded-xl border border-brand-outline bg-card pl-11 placeholder:text-muted-foreground placeholder:opacity-100 @max-[19rem]/app:pl-8 ${query === "" ? "pr-3 @max-[19rem]/app:pr-1" : "pr-12"}`}
      />
      {query !== "" && (
        <button
          type="button"
          aria-label={clearText}
          onClick={() => {
            onQuery("");
            fieldRef.current?.focus();
          }}
          className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center rounded-xl -outline-offset-2"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-4 fill-none stroke-current stroke-[1.5]"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      )}
      <p aria-live="polite" className="sr-only">
        {settledFound}
      </p>
    </search>
  );
}
