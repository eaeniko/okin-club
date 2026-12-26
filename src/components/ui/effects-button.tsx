"use client";

import { useRef } from "react";
import { EFFECTS_MODES, type EffectsMode } from "@/lib/effects/effects-mode";
import { EffectsControl } from "./effects-control";

type EffectsButtonProps = Readonly<{
  texts: Record<EffectsMode | "label", string>;
  panelId: string;
  // Where the button and its panel stand: each place that shows them decides.
  className: string;
  panelClassName: string;
}>;

// One small button with the current mode, closed. The browser's own popover opens it and closes it with
// Esc or a click outside, so it works without our script.
export function EffectsButton({
  texts,
  panelId,
  className,
  panelClassName,
}: EffectsButtonProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <div
      // A press between the radios, or on the button in Safari, focuses the nearest parent that can have it.
      // Without this it would be the content of the demo, and the panel would close before the press counts.
      tabIndex={-1}
      className={`outline-none ${className}`}
      onBlur={({ currentTarget, relatedTarget }) => {
        // Open, it would cover what the focus goes to.
        if (relatedTarget && !currentTarget.contains(relatedTarget))
          panelRef.current?.hidePopover();
      }}
    >
      <button
        type="button"
        popoverTarget={panelId}
        className="corner-button flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-outline bg-secondary px-4 text-sm font-medium hover:border-foreground"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 fill-ring"
        >
          <path d="M8 0l1.9 6.1L16 8l-6.1 1.9L8 16l-1.9-6.1L0 8l6.1-1.9z" />
        </svg>
        <span className="max-[19rem]:sr-only">
          {texts.label}:{" "}
          {EFFECTS_MODES.map((mode) => (
            <span key={mode} className={`shown-in-${mode}`}>
              {texts[mode]}
            </span>
          ))}
        </span>
      </button>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        className={`max-w-[calc(100vw-1.5rem)] rounded-3xl border border-brand-outline bg-card p-3 text-foreground max-[19rem]:p-1 ${panelClassName}`}
      >
        <EffectsControl texts={texts} />
      </div>
    </div>
  );
}
