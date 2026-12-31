import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReactionLayer } from "@/components/ui/reaction-layer";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { DemoLanding } from "./demo-landing";
import {
  APPS_WITH_FRAME,
  DEMO_LOADERS,
  type DemoModule,
  type DemoRootProps,
} from "./demo-registry";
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
  strip: {
    notice: "Preview: the final version will likely change",
    longNotice:
      "This is a preview. The final version may change, and probably will.",
    view: "View",
    views: { computer: "Computer", phone: "See it on a phone" },
  },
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

function LitDemo() {
  return <p>{LIT_CONTENT}</p>;
}

// The effects come with each demo.
const asModule = (demo: DemoModule["default"]): DemoModule => ({
  default: demo,
  ReactionLayer,
  DemoLanding,
});

function renderStage(locale: Locale = "en") {
  render(
    <DemoStage
      locale={locale}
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
  it("AC-7, AC-9: the dialog has the app's name, the notice and Close", async () => {
    vi.spyOn(DEMO_LOADERS, "lit").mockResolvedValue(asModule(LitDemo));
    renderStage();
    expect(screen.queryByRole("dialog")).toBeNull();

    changeAddress("#try-lit");

    const dialog = screen.getByRole("dialog", { name: "LIT" });
    const notice = screen.getByText("Demo: nothing is saved");
    expect(dialog.getAttribute("aria-describedby")).toBe(notice.id);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Close" }),
    );
    expect(await screen.findByText(LIT_CONTENT)).toBeDefined();
  });

  it.each([
    ["en", "en"],
    ["pt", "pt-BR"],
  ] as const)(
    "spec 016, AC-3: the demo says its language (%s)",
    (locale, tag) => {
      vi.spyOn(DEMO_LOADERS, "lit").mockReturnValue(
        Promise.withResolvers<DemoModule>().promise,
      );
      renderStage(locale);

      changeAddress("#try-lit");

      const dialog = screen.getByRole("dialog", { name: "LIT" });
      expect(dialog.getAttribute("lang")).toBe(tag);
    },
  );

  it("spec 014, AC-7: the effects button is there while the demo downloads; an app with a frame has the effects in a place of its own", () => {
    vi.spyOn(DEMO_LOADERS, "forum").mockReturnValue(
      Promise.withResolvers<DemoModule>().promise,
    );
    vi.spyOn(DEMO_LOADERS, "lit").mockReturnValue(
      Promise.withResolvers<DemoModule>().promise,
    );
    renderStage();
    const findEffects = () =>
      screen.queryByRole("button", { name: /^Effects: / });

    changeAddress("#try-forum");
    const content = screen.getByRole("group", { name: APP_NAMES.forum });
    expect(content.contains(findEffects())).toBe(true);

    changeAddress("#try-lit");
    expect(screen.getByRole("group", { name: "LIT" })).toBeDefined();
    expect(findEffects()).toBeNull();
  });

  it("AC-13: a failed download says so, and Try again downloads it again", async () => {
    vi.spyOn(DEMO_LOADERS, "lit")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(asModule(LitDemo));
    renderStage();
    changeAddress("#try-lit");

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("The demo did not load.");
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
        download.resolve(asModule(LitDemo));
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
      download.resolve(asModule(LitDemo));
      await download.promise;
    });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText(LIT_CONTENT)).toBeNull();
  });

  describe("spec 015: the frame of LIT", () => {
    const FIELD = "What you typed";
    const INNER = "A panel of the app";
    let mounts = 0;

    function DemoWithPanel({ effectsTexts }: DemoRootProps) {
      useEffect(() => {
        mounts += 1;
      }, []);
      return (
        <>
          <p>{`Mode: ${effectsTexts.paused}`}</p>
          <input aria-label={FIELD} />
          <dialog open aria-label={INNER} />
        </>
      );
    }

    async function openWithPanel(app: AppId) {
      mounts = 0;
      vi.spyOn(DEMO_LOADERS, app).mockResolvedValue(asModule(DemoWithPanel));
      renderStage();
      changeAddress(`#try-${app}`);
      return screen.findByRole<HTMLInputElement>("textbox", { name: FIELD });
    }

    function closeEvent(name: string) {
      fireEvent(screen.getByRole("dialog", { name }), new Event("close"));
    }

    it("only LIT has it", () => {
      expect(APPS_WITH_FRAME).toEqual(["lit"]);
    });

    it("AC-23a: the switch keeps the demo as it is, never mounted again", async () => {
      const field = await openWithPanel("lit");
      fireEvent.change(field, { target: { value: "Study" } });
      const frame = field.closest(".demo-app");
      expect(frame?.getAttribute("data-view")).toBe("computer");
      const views = screen.getByRole("group", { name: "View" });

      fireEvent.click(
        within(views).getByRole("radio", { name: "See it on a phone" }),
      );

      expect(frame?.getAttribute("data-view")).toBe("phone");
      expect(screen.getByRole("textbox", { name: FIELD })).toBe(field);
      expect(field.value).toBe("Study");
      expect(mounts).toBe(1);
    });

    it("AC-23a: the canvas of the reactions is outside the frame, which could change its place", async () => {
      const field = await openWithPanel("lit");
      const canvas = document.querySelector("canvas");

      expect(field.closest(".demo-app")).not.toBeNull();
      expect(canvas?.closest("dialog")).toBe(
        screen.getByRole("dialog", { name: "LIT" }),
      );
      expect(canvas?.closest(".demo-app")).toBeNull();
    });

    it("the demo gets the texts of the effects", async () => {
      await openWithPanel("lit");

      expect(screen.getByText("Mode: Paused")).toBeDefined();
    });

    it.each(["lit", "forum"] as const)(
      "in %s, closing a dialog inside the demo does not close the demo",
      async (app) => {
        await openWithPanel(app);

        closeEvent(INNER);
        expect(window.location.hash).toBe(`#try-${app}`);
        expect(
          screen.getByRole("dialog", { name: APP_NAMES[app] }),
        ).toBeDefined();

        closeEvent(APP_NAMES[app]);
        expect(window.location.hash).toBe("");
        expect(screen.queryByRole("dialog")).toBeNull();
      },
    );

    it("the other apps keep their bar, with no strip, no switch and no frame", async () => {
      const field = await openWithPanel("forum");

      expect(screen.queryByRole("radio", { name: "Computer" })).toBeNull();
      expect(screen.queryByText(TEXTS.strip.notice)).toBeNull();
      expect(field.closest(".demo-app")).toBeNull();
      expect(screen.getByText("Close").tagName).toBe("BUTTON");
    });
  });
});
