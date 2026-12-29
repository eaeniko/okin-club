import { useRef, useState } from "react";

type ActionButtonProps = Readonly<{
  label: string;
  // Told only to a screen reader, after the label: which of the equal buttons this one is.
  subject?: string;
  // There is nothing more to do: the button stays, so the focus is not lost.
  isOver?: boolean;
  onAct: (button: HTMLButtonElement) => void;
}>;

export function ActionButton({
  label,
  subject = "",
  isOver = false,
  onAct,
}: ActionButtonProps) {
  const pressedRef = useRef(subject);
  const [shown, setShown] = useState({ label, changes: 0 });
  // During the render, so the button never shows the new label still before it slides in.
  if (label !== shown.label) setShown({ label, changes: shown.changes + 1 });

  return (
    // The border is seen only with forced colors, which take the background away.
    <button
      type="button"
      aria-disabled={isOver}
      onClick={({ currentTarget, detail }) => {
        // The rest of a double click meant what the button said at the first one, and it may have changed.
        if (detail > 1 && subject !== pressedRef.current) return;
        pressedRef.current = subject;
        if (!isOver) onAct(currentTarget);
      }}
      className={`relative min-h-11 rounded-full border border-transparent px-5 font-semibold transition-colors ${
        isOver
          ? "cursor-default bg-secondary text-muted-foreground forced-colors:text-[GrayText]"
          : "cursor-pointer bg-product-button text-on-product hover:bg-foreground hover:text-background"
      }`}
    >
      <span
        key={shown.changes}
        className={shown.changes === 0 ? "inline-block" : "label-enter"}
      >
        {label}
      </span>
      {subject !== "" && (
        <>
          {" "}
          <span className="sr-only">{subject}</span>
        </>
      )}
    </button>
  );
}
