import { describe, expect, it } from "vitest";
import { chooseMode, readStreak, START_PACE, takeRest } from "./lit-mode";

const RELAXED = chooseMode(START_PACE, "relaxed");

describe("lit mode", () => {
  it("AC-10, AC-12: it starts in Challenge, with a streak of 6 and one rest kept", () => {
    expect(START_PACE).toEqual({
      mode: "challenge",
      isChallengeNext: false,
      isRestToday: false,
    });
    expect(readStreak("open")).toEqual({ days: 6, restsKept: 1 });
  });

  it("AC-10: a rest today holds the streak, which goes to 7, and spends the one kept", () => {
    const rested = takeRest(START_PACE);

    expect(rested.isRestToday).toBe(true);
    expect(readStreak("rest")).toEqual({ days: 7, restsKept: 0 });
  });

  it("AC-10: a finished day holds the streak too, and keeps the rest", () => {
    expect(readStreak("done")).toEqual({ days: 7, restsKept: 1 });
  });

  it("AC-10: a second press on the rest does nothing", () => {
    const rested = takeRest(START_PACE);

    expect(takeRest(rested)).toBe(rested);
  });

  it("AC-10: in Relaxed there is no rest to take", () => {
    expect(takeRest(RELAXED)).toBe(RELAXED);
  });

  it("AC-13: going down applies at once and keeps the rest already taken", () => {
    expect(RELAXED).toEqual({
      mode: "relaxed",
      isChallengeNext: false,
      isRestToday: false,
    });
    const rested = chooseMode(takeRest(START_PACE), "relaxed");
    expect(rested.mode).toBe("relaxed");
    expect(rested.isRestToday).toBe(true);
  });

  it("AC-13: going up is only marked for the next season, and a second press unmarks it", () => {
    const marked = chooseMode(RELAXED, "challenge");

    expect(marked).toEqual({ ...RELAXED, isChallengeNext: true });
    expect(chooseMode(marked, "challenge")).toEqual(RELAXED);
  });

  it("AC-13: pressing the current mode changes nothing, a mark included", () => {
    const marked = chooseMode(RELAXED, "challenge");

    expect(chooseMode(START_PACE, "challenge")).toBe(START_PACE);
    expect(chooseMode(marked, "relaxed")).toBe(marked);
  });
});
