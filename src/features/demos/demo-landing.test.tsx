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
  // What the browser says, which only changes from one frame to the next.
  currentTime = 0;
  startTime: number | null = performance.now();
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

  it("spec 015: the word comes at the name in the header of the app, if it has one", () => {
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      new FallingAnimation() as unknown as Animation,
    ]);
    const { getByText } = render(
      <dialog open>
        <h2>LIT, for a screen reader</h2>
        <p data-landing-mark="">LIT</p>
        <DemoLanding />
      </dialog>,
    );

    vi.advanceTimersByTime(IMPACT_MS);

    expect(react).toHaveBeenCalledExactlyOnceWith(getByText("LIT"), {
      kind: "land",
      message: "",
    });
  });

  it("spec 015: with the name in two places, the word comes at the one that shows", () => {
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      new FallingAnimation() as unknown as Animation,
    ]);
    vi.spyOn(Element.prototype, "getClientRects").mockImplementation(
      function getClientRects(this: Element) {
        return (this.id === "menu"
          ? [new DOMRect()]
          : []) as unknown as DOMRectList;
      },
    );
    const { getByText } = render(
      <dialog open>
        <p data-landing-mark="">LIT of the header</p>
        <p data-landing-mark="" id="menu">
          LIT of the menu
        </p>
        <DemoLanding />
      </dialog>,
    );

    vi.advanceTimersByTime(IMPACT_MS);

    expect(react).toHaveBeenCalledExactlyOnceWith(
      getByText("LIT of the menu"),
      { kind: "land", message: "" },
    );
  });

  it("P-058: on a busy phone, a demo that already landed gets no late word", () => {
    const fall = new FallingAnimation();
    fall.startTime = performance.now() - 300;
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      fall as unknown as Animation,
    ]);
    renderDemo();

    vi.advanceTimersByTime(2 * IMPACT_MS);

    expect(react).not.toHaveBeenCalled();
  });

  it("spec 003, AC-1: a fall that is about to start has all of its time ahead", () => {
    const fall = new FallingAnimation();
    fall.startTime = null;
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      fall as unknown as Animation,
    ]);
    renderDemo();

    vi.advanceTimersByTime(IMPACT_MS - 1);
    expect(react).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(react).toHaveBeenCalledOnce();
  });

  it("P-058: nor when the browser only tells later that the fall started long ago", () => {
    const fall = new FallingAnimation();
    fall.startTime = null;
    vi.spyOn(Element.prototype, "getAnimations").mockReturnValue([
      fall as unknown as Animation,
    ]);
    renderDemo();
    fall.startTime = performance.now() - 300;

    vi.advanceTimersByTime(2 * IMPACT_MS);

    expect(react).not.toHaveBeenCalled();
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
