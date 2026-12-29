import { useEffect, useRef } from "react";
import { Oki } from "@/components/ui/oki";
import { jumpOki } from "@/lib/effects/oki-jump";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import type { LitStateProps } from "./lit-tab-props";
import { readOkiLine } from "./oki-line";

// Gives the Oki one jump for each task done. A task undone, and a change of mode or of view, only remember the count.
function useJump(doneCount: number) {
  const okiRef = useRef<HTMLSpanElement>(null);
  const lastCountRef = useRef(doneCount);
  const [mode] = useEffectsMode();

  useEffect(() => {
    const isOneMore = doneCount > lastCountRef.current;
    lastCountRef.current = doneCount;
    if (!isOneMore || mode !== "anime" || !okiRef.current) return;
    const jump = jumpOki(okiRef.current);
    return () => {
      jump.cancel();
    };
  }, [doneCount, mode]);

  return okiRef;
}

// At the end of the menu of a computer. Its line is plain text, for whoever goes there: a screen reader already hears the
// result of each task from the reaction, and must not hear a second one.
export function OkiCompanion({ locale, state }: LitStateProps) {
  const okiRef = useJump(state.tasks.filter(({ isDone }) => isDone).length);

  return (
    <div data-companion className="flex items-center gap-3 p-1">
      <span ref={okiRef} className="w-11 flex-none origin-bottom">
        {/* Not in step with the Okis of the brand and of the assistant. */}
        <Oki
          costume="lit"
          className="[--oki-blink:6.7s]! [--oki-breath:2.9s]!"
        />
      </span>
      <p className="min-w-0 text-sm text-pretty text-muted-foreground">
        {readOkiLine({ locale, state })}
      </p>
    </div>
  );
}
