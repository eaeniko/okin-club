"use client";

import { useRef } from "react";
import {
  languageChoices,
  type SiteLanguage,
  type SitePage,
} from "@/lib/locales";
import { Flag } from "./flag";

const LIST_ID = "language-list";
// "Only the home page". In Thai on every page: only who reads Thai needs it.
const ONLY_HOME_NOTE = "เฉพาะหน้าแรก";

// An open popover is out of the header, so the place is counted from the window: under the header, and as far from the
// right as the content of .page-width. Below 19rem the header has two lines and scrolls away, and the list goes with it.
// In a window lower than the list (a phone on its side, with zoom) the list scrolls inside.
const LIST_PLACE =
  "fixed inset-auto top-16 max-h-[calc(100dvh-4.5rem)] scroll-p-1.5 right-[max(clamp(0.75rem,4vw,3rem),calc((100%-77.5rem)/2+3rem))] max-[19rem]:absolute max-[19rem]:top-27 max-[19rem]:max-h-none";

type LanguageSelectorProps = Readonly<{
  current: SiteLanguage;
  page: SitePage;
  label: string;
}>;

// The browser's own popover opens the list and closes it with Esc or a click outside, so it works without our script.
export function LanguageSelector({
  current,
  page,
  label,
}: LanguageSelectorProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const choices = languageChoices(page);

  return (
    <nav
      aria-label={label}
      className="language-selector"
      onBlur={({ currentTarget, relatedTarget }) => {
        const list = listRef.current;
        // Without popover the links are always there (globals.css) and there is nothing to close.
        if (!list || !("hidePopover" in list)) return;
        // Open, it would cover what the focus goes to.
        if (relatedTarget && !currentTarget.contains(relatedTarget))
          list.hidePopover();
      }}
    >
      <button
        type="button"
        popoverTarget={LIST_ID}
        className="language-button group flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-brand-outline bg-secondary text-sm font-medium hover:border-foreground has-[+:popover-open]:border-foreground sm:px-2.5 scene:gap-2 scene:px-3.5 scene:text-base"
      >
        <LineIcon
          path="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0"
          className="size-4.5"
        />
        {/* Hidden only from the eyes: a screen reader needs the name at every width. */}
        <span className="max-sm:sr-only">
          <span className="sr-only">{label}:</span>{" "}
          {choices.find(({ language }) => language === current)?.name}
        </span>
        <LineIcon
          path="M6 9l6 6l6-6"
          className="size-4 group-has-[+:popover-open]:rotate-180 max-sm:hidden"
        />
      </button>
      <ul
        ref={listRef}
        id={LIST_ID}
        popover="auto"
        className={`language-list m-0 w-52 max-w-[calc(100%-1.5rem)] rounded-3xl border border-brand-outline bg-card p-1.5 text-foreground ${LIST_PLACE}`}
      >
        {choices.map(({ language, name, tag, path, isOnlyHome }) => (
          <li key={language}>
            <a
              href={path}
              lang={tag}
              hrefLang={tag}
              aria-current={language === current ? "page" : undefined}
              className="flex min-h-11 items-center gap-3 rounded-[1.125rem] px-3.5 py-1 font-medium hover:bg-secondary aria-[current=page]:bg-secondary max-[19rem]:gap-2 max-[19rem]:px-2"
            >
              <Flag locale={language} className="h-3.5 flex-none" />
              <span>
                {name}
                {isOnlyHome && (
                  <span className="block text-sm font-normal text-muted-foreground">
                    {ONLY_HOME_NOTE}
                  </span>
                )}
              </span>
              {language === current && (
                <LineIcon
                  path="M5 12.5l4.5 4.5L19 7.5"
                  className="ml-auto size-5"
                />
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function LineIcon({
  path,
  className,
}: Readonly<{ path: string; className: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`flex-none fill-none stroke-current ${className}`}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
