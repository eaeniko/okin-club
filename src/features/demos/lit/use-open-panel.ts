import { useRef, useState, type MouseEvent } from "react";

// The panel that is open. One that opens or closes puts something else under the pointer, and the rest of a double click
// would fall on it: the element around the whole app drops it.
export function useOpenPanel<Panel extends string>() {
  const [panel, setPanel] = useState<Panel | null>(null);
  const hasChanged = useRef(false);

  // For what else puts something new under the pointer.
  const endClick = () => {
    hasChanged.current = true;
  };
  const changePanel = (next: Panel | null) => {
    endClick();
    setPanel(next);
  };
  // On the press too, or it would take the focus from where the panel left it.
  const dropRestOfDoubleClick = (event: MouseEvent) => {
    if (event.detail <= 1) hasChanged.current = false;
    if (!hasChanged.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return { panel, changePanel, endClick, dropRestOfDoubleClick };
}
