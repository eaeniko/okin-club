import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemoLanding } from "./demo-landing";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

// jsdom has no animations: this one is the fall of motion.css, just started.
class FallingAnimation {
  animationName = "demo-fall";
  currentTime = 0;
  effect = { getComputedTiming: () => ({ duration: 400 }) };
}
const IMPACT_MS = 220;

function renderDemo() {
  return render(
    <dialog open>
      <h2>LIT</h2>
      <DemoLanding />
    </dialog>,
  );
}

beforeEach(() => {
  react.mockClear();
  vi.useFakeTimers();
  vi.stubGlobal("CSSAnimation", FallingAnimation);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("DemoLanding", () => {
  it("spec 003, AC-1: the word comes when the demo hits the ground, at its title", () => {
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      new FallingAnimation() as unknown as Animation,
    ]);
    const { getByRole } = renderDemo();

    vi.advanceTimersByTime(IMPACT_MS - 1);
    expect(react).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(react).toHaveBeenCalledExactlyOnceWith(getByRole("heading"), {
      kind: "land",
      message: "",
    });
  });

  it("spec 003, AC-1: a demo closed while it falls says nothing", () => {
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      new FallingAnimation() as unknown as Animation,
    ]);
    const { unmount } = renderDemo();

    unmount();
    vi.advanceTimersByTime(IMPACT_MS);

    expect(react).not.toHaveBeenCalled();
  });

  it("spec 003, AC-1: without a fall, as in Simple and Paused, there is no word", () => {
    renderDemo();
    vi.advanceTimersByTime(IMPACT_MS);

    expect(react).not.toHaveBeenCalled();
  });
});
