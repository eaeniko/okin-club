import { useEffect, useRef, type RefObject } from "react";

type EscapeToClearOptions = Readonly<{
  // Something is written in the search.
  isOn: boolean;
  onClear: () => void;
  fieldRef: RefObject<HTMLInputElement | null>;
}>;

// The focus may be nowhere, so the place of the key does not tell if a panel is open.
function isUnderPanel(field: Element) {
  return [...document.querySelectorAll("dialog[open]")].some(
    (dialog) => !dialog.contains(field),
  );
}

// The first Esc on a screen clears its search, wherever the focus is: left to the browser, it would close the whole demo.
export function useEscapeToClear({
  isOn,
  onClear,
  fieldRef,
}: EscapeToClearOptions) {
  // What had the focus at that Esc.
  const focusedRef = useRef<Element | null>(null);

  useEffect(() => {
    if (isOn) return;
    const focused = focusedRef.current;
    focusedRef.current = null;
    if (!(focused instanceof HTMLElement)) return;
    // A row that changes place loses the focus, and what only a search shows is gone.
    if (focused !== document.activeElement) focused.focus();
    if (focused !== document.activeElement) fieldRef.current?.focus();
  }, [isOn, fieldRef]);

  useEffect(() => {
    if (!isOn) return;
    function takeKey(event: KeyboardEvent) {
      // A menu took it already, or it ends a word in a Japanese or Chinese keyboard.
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.isComposing) return;
      if (!fieldRef.current || isUnderPanel(fieldRef.current)) return;
      event.preventDefault();
      focusedRef.current = document.activeElement;
      onClear();
    }
    // The last place the key gets to: everything on the screen had its turn.
    window.addEventListener("keydown", takeKey);
    return () => {
      window.removeEventListener("keydown", takeKey);
    };
  });
}
