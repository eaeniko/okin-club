"use client";

import { EffectsControl } from "@/components/ui/effects-control";
import { EFFECTS_MODES } from "@/lib/effects/effects-mode";
import type { Dictionary } from "../dictionaries";

const PANEL_ID = "effects-panel";

// At the corner, closed: one small button with the current mode. The browser's own popover opens it and
// closes it with Esc or a click outside, so it works without our script. The panel comes before the
// control of an open demo in the page: use-effects-mode.ts reads the first one.
export function FloatingEffects({
  texts,
}: Readonly<{ texts: Dictionary["effects"] }>) {
  return (
    <div
      className="fixed left-3 bottom-3 z-10 scene:left-6 scene:bottom-6"
      onBlur={({ currentTarget, relatedTarget }) => {
        // Open, it would cover the links of the footer the focus goes to.
        if (relatedTarget && !currentTarget.contains(relatedTarget))
          document.getElementById(PANEL_ID)?.hidePopover();
      }}
    >
      <button
        type="button"
        popoverTarget={PANEL_ID}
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
        id={PANEL_ID}
        popover="auto"
        className="inset-auto left-3 bottom-17 m-0 max-w-[calc(100vw-1.5rem)] rounded-3xl border border-brand-outline bg-card p-3 text-foreground scene:left-6 scene:bottom-20"
      >
        <EffectsControl texts={texts} />
      </div>
    </div>
  );
}
