// The demo falls onto the screen (motion.css, "demo-fall"). Both numbers follow that animation.
export const DEMO_FALL_NAME = "demo-fall";
const IMPACT_PART = 0.55;

type FallMoment = Readonly<{ durationMs: number; elapsedMs: number }>;

export function msUntilImpact({ durationMs, elapsedMs }: FallMoment) {
  const left = Math.round(durationMs * IMPACT_PART - elapsedMs);
  return left >= 0 ? left : null;
}
