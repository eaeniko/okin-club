"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

type DemoTabsProps<Tab extends string> = Readonly<{
  // What the tabs are, for a screen reader.
  label: string;
  tabs: readonly Tab[];
  names: Readonly<Record<Tab, string>>;
  chosen: Tab;
  onChoose: (tab: Tab) => void;
  // The content of the chosen tab.
  children: ReactNode;
}>;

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
  label,
  tabs,
  names,
  chosen,
  onChoose,
  children,
}: DemoTabsProps<Tab>) {
  const id = useId();
  const panelId = `${id}-panel`;
  const buttons = useRef(new Map<Tab, HTMLButtonElement>());

  function moveWithKeys(event: KeyboardEvent) {
    // With one of these the arrows are the browser's: Alt and Left goes back a page.
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const next = findNextIndex(event.key, tabs.indexOf(chosen), tabs.length);
    const tab = next === undefined ? undefined : tabs[next];
    if (tab === undefined) return;
    event.preventDefault();
    onChoose(tab);
    buttons.current.get(tab)?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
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
            className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 font-medium hover:border-foreground aria-selected:border-foreground aria-selected:bg-foreground aria-selected:text-background aria-selected:forced-selected"
          >
            {names[tab]}
          </button>
        ))}
      </div>
      {/* In the Tab order, so the keyboard reaches a tab with no button in it. */}
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={`${id}-tab-${chosen}`}
        tabIndex={0}
      >
        {children}
      </div>
    </>
  );
}
