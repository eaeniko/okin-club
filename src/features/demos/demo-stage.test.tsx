import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_LOADERS } from "./demo-registry";
import { DemoStage } from "./demo-stage";

const APP_NAMES = {
  skills: "Skills",
  lit: "LIT",
  tracker: "Tracker",
  forum: "Forum",
  creators: "Creators",
};

const TEXTS = {
  notice: "Demo: nothing is saved",
  close: "Close",
  loading: "Loading the demo…",
  failed: "The demo did not load.",
  tryAgain: "Try again",
};
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};

const LIT_CONTENT = "The LIT demo";
const SHORT_WAIT_MS = 1000;
const DOWNLOAD_LIMIT_MS = 15_000;

type DemoModule = Awaited<ReturnType<(typeof DEMO_LOADERS)["lit"]>>;

function LitDemo() {
  return <p>{LIT_CONTENT}</p>;
}

function renderStage() {
  render(
    <DemoStage
      locale="en"
      appNames={APP_NAMES}
      texts={TEXTS}
      effectsTexts={EFFECTS_TEXTS}
    />,
  );
}

function wait(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

function changeAddress(hash: string) {
  act(() => {
    window.history.replaceState(null, "", `/${hash}`);
    window.dispatchEvent(
      new HashChangeEvent("hashchange", { newURL: window.location.href }),
    );
  });
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});

describe("DemoStage", () => {
  it("AC-7, AC-9: the dialog has the app's name, the notice, the effects button and Close", async () => {
    vi.spyOn(DEMO_LOADERS, "lit").mockResolvedValue({ default: LitDemo });
    renderStage();
    expect(screen.queryByRole("dialog")).toBeNull();

    changeAddress("#try-lit");

    const dialog = screen.getByRole("dialog", { name: "LIT" });
    const notice = screen.getByText("Demo: nothing is saved");
    expect(dialog.getAttribute("aria-describedby")).toBe(notice.id);
    // Spec 014, AC-7: there while the demo downloads, so nothing moves when it arrives.
    const effects = screen.getByRole("button", { name: /^Effects: / });
    const content = screen.getByRole("group", { name: "LIT" });
    expect(content.contains(effects)).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close" }),
    );
    expect(await screen.findByText(LIT_CONTENT)).toBeDefined();
  });

  it("AC-13: a failed download says so, and Try again downloads it again", async () => {
    vi.spyOn(DEMO_LOADERS, "lit")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ default: LitDemo });
    renderStage();
    changeAddress("#try-lit");

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("The demo did not load.");
    expect(screen.getByRole("button", { name: /^Effects: / })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText(LIT_CONTENT)).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
    // The button is gone: the focus waits on the content, which has the name of the app.
    expect(document.activeElement).toBe(
      screen.getByRole("group", { name: "LIT" }),
    );
  });

  describe("while it downloads", () => {
    const download = Promise.withResolvers<DemoModule>();

    beforeEach(() => {
      vi.useFakeTimers();
      vi.spyOn(DEMO_LOADERS, "lit").mockReturnValue(download.promise);
      renderStage();
      changeAddress("#try-lit");
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("AC-13: a region that is there from the start says that the demo is loading", () => {
      const region = screen.getByRole("status");
      expect(region.textContent).toBe("");
      // A screen reader may keep quiet inside something marked as busy.
      expect(region.closest("[aria-busy=true]")).toBeNull();

      wait(SHORT_WAIT_MS);

      expect(region.textContent).toBe(TEXTS.loading);
      expect(screen.getByRole("status")).toBe(region);
    });

    it("AC-13: a download that hangs shows the error, and Try again waits for it once more", async () => {
      wait(DOWNLOAD_LIMIT_MS - 1);
      expect(screen.queryByRole("alert")).toBeNull();
      wait(1);
      expect(screen.getByRole("alert").textContent).toContain(TEXTS.failed);
      expect(screen.getByRole("status").textContent).toBe("");

      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      wait(SHORT_WAIT_MS);
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.getByRole("status").textContent).toBe(TEXTS.loading);

      await act(async () => {
        download.resolve({ default: LitDemo });
        await vi.advanceTimersByTimeAsync(0);
      });
      expect(screen.getByText(LIT_CONTENT)).toBeDefined();
      wait(DOWNLOAD_LIMIT_MS);
      expect(screen.queryByRole("alert")).toBeNull();
    });
  });

  it("AC-7: a download that ends after closing opens nothing", async () => {
    const download = Promise.withResolvers<DemoModule>();
    vi.spyOn(DEMO_LOADERS, "lit").mockReturnValue(download.promise);
    renderStage();
    changeAddress("#try-lit");
    changeAddress("");

    await act(async () => {
      download.resolve({ default: LitDemo });
      await download.promise;
    });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText(LIT_CONTENT)).toBeNull();
  });
});
