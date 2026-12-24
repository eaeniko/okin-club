import { describe, expect, it } from "vitest";
import { createTones, mixColors } from "./reaction-tones";
import type { ReactionColors } from "./shape-primitives";

const COLORS: ReactionColors = {
  ink: "#0a0910",
  paper: "#f4f1ff",
  shade: "#d2cee8",
  product: "#8b5cf6",
  gain: "#ffc53d",
  outline: "#6a6494",
  drawingLine: "#a39bc8",
};

describe("mixColors", () => {
  it("spec 011, AC-1: mixes two colors, with 3 or 6 digits each", () => {
    expect(mixColors("#ffffff", "#000000", 0.5)).toBe("#808080");
    expect(mixColors("#fff", "#000", 1)).toBe("#ffffff");
    expect(mixColors("#fff", "#000", 0)).toBe("#000000");
    expect(mixColors("#f80", "#000000", 0.5)).toBe("#804400");
  });
});

describe("createTones", () => {
  it("spec 011, AC-1: the paint comes from the color of the app", () => {
    const lit = createTones(COLORS);
    const skills = createTones({ ...COLORS, product: "#22d3ee" });

    for (const tone of ["base", "light", "deep", "stroke"] as const)
      expect(skills[tone]).not.toBe(lit[tone]);
    expect(lit.base).toBe(COLORS.product);
    expect(lit.light).toBe(mixColors(COLORS.product, COLORS.paper, 0.52));
    expect(lit.deep).toBe(mixColors(COLORS.product, COLORS.ink, 0.62));
    expect(lit.stroke).toBe(mixColors(lit.base, lit.deep, 0.55));
  });

  it("spec 011, AC-1: the gray of what is taken back is the same in every app", () => {
    const { gray, grayShade, grayFold } = createTones(COLORS);

    expect({ gray, grayShade, grayFold }).toEqual({
      gray: "#a39bc8",
      grayShade: "#6a6494",
      // 68% of the shade, the rest ink.
      grayFold: "#4b476a",
    });
  });
});
