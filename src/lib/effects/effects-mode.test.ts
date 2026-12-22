import { describe, expect, it } from "vitest";
import { initialEffectsMode } from "./effects-mode";

const NO_SIGNALS = { prefersReducedMotion: false, savesData: false };

describe("initialEffectsMode", () => {
  it("AC-14: starts as Anime when the browser reports nothing", () => {
    expect(initialEffectsMode(NO_SIGNALS)).toBe("anime");
  });

  it("AC-14: starts as Paused with reduced motion, even with data saving", () => {
    expect(
      initialEffectsMode({
        prefersReducedMotion: true,
        savesData: true,
        connection: "2g",
      }),
    ).toBe("paused");
  });

  it("AC-14: starts as Simple with data saving", () => {
    expect(initialEffectsMode({ ...NO_SIGNALS, savesData: true })).toBe(
      "simple",
    );
  });

  it.each([
    { connection: "slow-2g", mode: "simple" },
    { connection: "2g", mode: "simple" },
    { connection: "3g", mode: "anime" },
    { connection: "4g", mode: "anime" },
  ])("AC-14: starts as $mode on $connection", ({ connection, mode }) => {
    expect(initialEffectsMode({ ...NO_SIGNALS, connection })).toBe(mode);
  });
});
