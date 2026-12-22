import { useSyncExternalStore } from "react";
import {
  DEFAULT_EFFECTS_MODE,
  EFFECTS_MODES,
  initialEffectsMode,
  type EffectsMode,
} from "./effects-mode";

// Only some browsers report the connection, so TypeScript's own types leave it out.
type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
};

const listeners = new Set<() => void>();

// The header's radios hold the mode: the CSS reads them, so they work before any script and without
// one. They come first in the page; a second control, inside a demo, follows them.
function headerRadio(mode: EffectsMode): HTMLInputElement | null {
  return document.querySelector(`input.effects-${mode}`);
}

function currentMode(): EffectsMode {
  return (
    EFFECTS_MODES.find((mode) => headerRadio(mode)?.checked) ??
    DEFAULT_EFFECTS_MODE
  );
}

function changeMode(mode: EffectsMode) {
  const radio = headerRadio(mode);
  if (radio) radio.checked = true;
  for (const notify of listeners) notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readSignals() {
  const { connection } = navigator as NavigatorWithConnection;
  return {
    prefersReducedMotion: matchMedia("(prefers-reduced-motion: reduce)")
      .matches,
    savesData: connection?.saveData ?? false,
    connection: connection?.effectiveType,
  };
}

// Runs once per visit. From here on the radios alone decide what moves: the mark on the root tells
// motion.css to stop following the system's setting.
export function startEffects() {
  const { dataset } = document.documentElement;
  if (dataset.effectsReady !== undefined) return;
  // Another mode here is a choice the person made before the script arrived: it stays.
  if (currentMode() === DEFAULT_EFFECTS_MODE)
    changeMode(initialEffectsMode(readSignals()));
  dataset.effectsReady = "";
}

export function useEffectsMode(): [EffectsMode, (mode: EffectsMode) => void] {
  const mode = useSyncExternalStore(
    subscribe,
    currentMode,
    () => DEFAULT_EFFECTS_MODE,
  );
  return [mode, changeMode];
}
