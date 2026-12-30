"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

type TabsLook = "row" | "app";

type DemoTabsProps<Tab extends string> = Readonly<{
  // A row of buttons over the content; or the navigation of an app: a bar at the bottom, a menu at the left on a computer.
  look?: TabsLook;
  // What the tabs are, for a screen reader.
  label: string;
  tabs: readonly Tab[];
  names: Readonly<Record<Tab, string>>;
  // Drawn in the color around them. Only in the look of an app.
  icons?: Readonly<Record<Tab, ReactNode>>;
  // At the start of the menu, and at its end, on a computer. Only in the look of an app.
  head?: ReactNode;
  foot?: ReactNode;
  chosen: Tab;
  onChoose: (tab: Tab) => void;
  // The name of the content, when it is not the one of the chosen tab.
  panelLabel?: string;
  // The content of the chosen tab.
  children: ReactNode;
}>;

type LookClasses = Readonly<
  Record<"menu" | "list" | "tab" | "name" | "panel", string>
>;

const LOOKS: Record<TabsLook, LookClasses> = {
  row: {
    menu: "contents",
    list: "flex flex-wrap gap-2",
    tab: "min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 font-medium hover:border-foreground aria-selected:border-foreground aria-selected:bg-foreground aria-selected:text-background aria-selected:forced-selected",
    name: "",
    panel: "",
  },
  app: {
    menu: "app-menu glass fixed inset-x-3 bottom-3 z-10 mx-auto flex h-(--app-bar-height) max-w-md flex-col rounded-2xl p-1 @5xl/app:inset-y-4 @5xl/app:right-auto @5xl/app:left-4 @5xl/app:h-auto @5xl/app:w-57 @5xl/app:p-3",
    list: "flex min-h-0 flex-1 gap-1 @5xl/app:flex-none @5xl/app:flex-col",
    tab: "group relative flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium text-muted-foreground -outline-offset-2 hover:text-foreground aria-selected:bg-foreground/15 aria-selected:text-foreground aria-selected:forced-selected @5xl/app:min-h-12 @5xl/app:flex-none @5xl/app:flex-row @5xl/app:justify-start @5xl/app:gap-3 @5xl/app:px-3 @5xl/app:text-base @5xl/app:aria-selected:bg-product/20",
    // Three names do not fit in a phone zoomed to 200%: the icons stay, and a screen reader still has the names.
    name: "@max-[19rem]/app:sr-only",
    // Free room at the end: the last line scrolls clear of the bar and of the button over it.
    panel:
      "pb-[calc(var(--app-bar-height)+4.75rem)] @5xl/app:ml-57 @5xl/app:pb-0",
  },
};

// A bar in one view is a column in the other, and the person uses the arrows they see.
const APP_KEYS: Readonly<Record<string, string>> = {
  ArrowUp: "ArrowLeft",
  ArrowDown: "ArrowRight",
};

function findNextIndex(key: string, current: number, count: number) {
  switch (key) {
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "ArrowRight":
      return (current + 1) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return undefined;
  }
}

// The screens of a demo. The caller keeps the state, so a change of tab loses nothing.
export function DemoTabs<Tab extends string>({
  look = "row",
  label,
  tabs,
  names,
  icons,
  head,
  foot,
  chosen,
  onChoose,
  panelLabel,
  children,
}: DemoTabsProps<Tab>) {
  const id = useId();
  const panelId = `${id}-panel`;
  const buttons = useRef(new Map<Tab, HTMLButtonElement>());
  const classes = LOOKS[look];

  function moveWithKeys(event: KeyboardEvent) {
    // With one of these the arrows are the browser's: Alt and Left goes back a page.
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const key = look === "app" ? (APP_KEYS[event.key] ?? event.key) : event.key;
    const next = findNextIndex(key, tabs.indexOf(chosen), tabs.length);
    const tab = next === undefined ? undefined : tabs[next];
    if (tab === undefined) return;
    event.preventDefault();
    onChoose(tab);
    buttons.current.get(tab)?.focus();
  }

  return (
    <>
      <div className={classes.menu}>
        {head !== undefined && (
          <div className="hidden px-2 pt-2 pb-5 @5xl/app:block">{head}</div>
        )}
        <div role="tablist" aria-label={label} className={classes.list}>
          {tabs.map((tab) => (
            <button
              key={tab}
              ref={(button) => {
                if (button) buttons.current.set(tab, button);
                else buttons.current.delete(tab);
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${tab}`}
              aria-selected={tab === chosen}
              aria-controls={panelId}
              tabIndex={tab === chosen ? 0 : -1}
              onClick={() => {
                onChoose(tab);
              }}
              onKeyDown={moveWithKeys}
              className={classes.tab}
            >
              {icons && (
                <span
                  aria-hidden="true"
                  className="size-6 flex-none group-aria-selected:text-product forced-colors:group-aria-selected:text-current"
                >
                  {icons[tab]}
                </span>
              )}
              <span className={classes.name}>{names[tab]}</span>
            </button>
          ))}
        </div>
        {foot !== undefined && (
          // As tall as the room the tabs leave: without enough of it, the foot goes away (demo-frame.css).
          <div className="app-menu-foot hidden min-h-0 flex-1 flex-col justify-end @5xl/app:flex">
            {foot}
          </div>
        )}
      </div>
      {/* In the Tab order, so the keyboard reaches a tab with no button in it. */}
      <div
        role="tabpanel"
        id={panelId}
        aria-label={panelLabel}
        aria-labelledby={
          panelLabel === undefined ? `${id}-tab-${chosen}` : undefined
        }
        tabIndex={0}
        className={classes.panel}
      >
        {children}
      </div>
    </>
  );
}
