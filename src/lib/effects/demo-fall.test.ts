import { describe, expect, it } from "vitest";
import { msUntilImpact } from "@/lib/effects/demo-fall";

// Spec 003, AC-1: the word shows when the demo hits the ground, not when it settles.
describe("msUntilImpact", () => {
  it("waits for what is left of the fall", () => {
    expect(msUntilImpact({ durationMs: 400, elapsedMs: 0 })).toBe(220);
    expect(msUntilImpact({ durationMs: 400, elapsedMs: 100 })).toBe(120);
  });

  it("is null when the demo already landed: a late word would come from nowhere", () => {
    expect(msUntilImpact({ durationMs: 400, elapsedMs: 300 })).toBeNull();
  });
});
