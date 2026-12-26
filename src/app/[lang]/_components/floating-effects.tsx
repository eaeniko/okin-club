import { EffectsButton } from "@/components/ui/effects-button";
import type { Dictionary } from "../dictionaries";

// At the corner of the page. It comes before the control of an open demo in the page:
// use-effects-mode.ts reads the first one.
export function FloatingEffects({
  texts,
}: Readonly<{ texts: Dictionary["effects"] }>) {
  return (
    <EffectsButton
      texts={texts}
      panelId="effects-panel"
      className="fixed left-3 bottom-3 z-10 scene:left-6 scene:bottom-6"
      panelClassName="inset-auto left-3 bottom-17 m-0 scene:left-6 scene:bottom-20"
    />
  );
}
