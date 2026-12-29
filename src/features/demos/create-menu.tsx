"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const PLUS = "M8 2v12M2 8h12";
const CROSS = "M3 3l10 10M13 3L3 13";

type CreateItem = Readonly<{ id: string; name: string; icon: ReactNode }>;

type CreateMenuProps = Readonly<{
  label: string;
  // What the floating button says while the menu is open.
  closeText: string;
  items: readonly CreateItem[];
  onChoose: (id: string) => void;
}>;

function findNextIndex(key: string, current: number, count: number) {
  switch (key) {
    case "ArrowUp":
      return (current - 1 + count) % count;
    case "ArrowDown":
      return (current + 1) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return undefined;
  }
}

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]"),
  ];
  const current = items.findIndex((item) => item === document.activeElement);
  const next = findNextIndex(event.key, current, items.length);
  if (next === undefined) return;
  event.preventDefault();
  items[next]?.focus();
}

type OutsidePressOptions = Readonly<{
  isOpen: boolean;
  isInside: (target: Node) => boolean;
  onPress: () => void;
}>;

// The first press outside only closes the menu: nothing else on the page gets it, the strip of the site included.
function useOutsidePress({ isOpen, isInside, onPress }: OutsidePressOptions) {
  useEffect(() => {
    if (!isOpen) return;
    function takePress(event: MouseEvent) {
      if (event.target instanceof Node && isInside(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      onPress();
    }
    window.addEventListener("click", takePress, { capture: true });
    return () => {
      window.removeEventListener("click", takePress, { capture: true });
    };
  });
}

// The one button that creates, with its menu. On a phone it floats over the bar of the app; on a computer it stands where it
// is written, beside the title. Nothing around it may move or blur, or it would float in the wrong place (demo-frame.css).
export function CreateMenu({
  label,
  closeText,
  items,
  onChoose,
}: CreateMenuProps) {
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // The focus goes to the button first: a panel that opens now gives it back there.
  function close() {
    buttonRef.current?.focus();
    setIsOpen(false);
  }

  useEffect(() => {
    if (isOpen)
      menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [isOpen]);

  useOutsidePress({
    isOpen,
    isInside: (target) =>
      [buttonRef, menuRef].some(({ current }) => current?.contains(target)),
    onPress: close,
  });

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    // Left to the browser, Esc would close the demo too, and Tab goes on from the button.
    if (event.key === "Escape") event.preventDefault();
    if (event.key === "Escape" || event.key === "Tab") close();
    else moveFocus(event);
  }

  return (
    <div className="fixed right-3 bottom-[calc(var(--app-bar-height)+1.5rem)] z-20 flex-none @5xl/app:relative @5xl/app:right-auto @5xl/app:bottom-auto">
      {isOpen && (
        <>
          {/* A pointer, or an iPhone would not tell the page about a tap on it. */}
          <div
            aria-hidden="true"
            className="fixed inset-0 cursor-pointer bg-background/70 @5xl/app:bg-transparent"
          />
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={label}
            tabIndex={-1}
            onKeyDown={handleKey}
            className="glass absolute right-0 bottom-full mb-2 w-max max-w-[calc(100cqi-1.5rem)] min-w-40 rounded-2xl p-1.5 @5xl/app:top-full @5xl/app:bottom-auto @5xl/app:mt-2 @5xl/app:mb-0"
          >
            {items.map(({ id, name, icon }) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  close();
                  onChoose(id);
                }}
                className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-4 text-left font-medium -outline-offset-2 hover:bg-foreground/10"
              >
                <span
                  aria-hidden="true"
                  className="size-5 flex-none text-product"
                >
                  {icon}
                </span>
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => {
          if (isOpen) close();
          else setIsOpen(true);
        }}
        className="relative flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-product-button px-5 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background forced-colors:border forced-colors:border-[color:ButtonText]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 fill-none stroke-current stroke-2"
        >
          <path d={PLUS} className={isOpen ? "hidden @5xl/app:inline" : ""} />
          {isOpen && <path d={CROSS} className="@5xl/app:hidden" />}
        </svg>
        <span className={isOpen ? "hidden @5xl/app:inline" : ""}>{label}</span>
        {isOpen && <span className="@5xl/app:hidden">{closeText}</span>}
      </button>
    </div>
  );
}
