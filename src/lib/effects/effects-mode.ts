export const EFFECTS_MODES = ["anime", "simple", "paused"] as const;
export type EffectsMode = (typeof EFFECTS_MODES)[number];

// The mode in the HTML of the server, before any script runs.
export const DEFAULT_EFFECTS_MODE: EffectsMode = "anime";

const SLOW_CONNECTIONS = ["slow-2g", "2g"];

type EffectsSignals = {
  prefersReducedMotion: boolean;
  savesData: boolean;
  connection?: string;
};

export function initialEffectsMode({
  prefersReducedMotion,
  savesData,
  connection = "",
}: EffectsSignals): EffectsMode {
  if (prefersReducedMotion) return "paused";
  if (savesData || SLOW_CONNECTIONS.includes(connection)) return "simple";
  return DEFAULT_EFFECTS_MODE;
}
