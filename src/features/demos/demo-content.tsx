"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EffectsButton } from "@/components/ui/effects-button";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { DEMO_LOADERS, type EffectsTexts } from "./demo-registry";
import type { DemoView } from "./demo-view";
import { useSettledText } from "./use-settled-text";

// A download longer than this counts as failed.
const DOWNLOAD_LIMIT_MS = 15_000;
// The space above the effects button (pt-3).
const EFFECTS_BUTTON_TOP_PX = 12;
// A fast download shows no text, which would only flash.
const LOADING_TEXT_DELAY_MS = 300;

// The effects come with the demo, so the page itself does not carry them.
async function loadDemo(app: AppId) {
  const [{ default: Demo }, { ReactionLayer }, { DemoLanding }] =
    await Promise.all([
      DEMO_LOADERS[app](),
      import("@/components/ui/reaction-layer"),
      import("./demo-landing"),
    ]);
  return { Demo, ReactionLayer, DemoLanding };
}

export type DemoContentTexts = Readonly<{
  loading: string;
  failed: string;
  tryAgain: string;
}>;

type LoadedDemo = Awaited<ReturnType<typeof loadDemo>>;

type DemoContentProps = Readonly<{
  app: AppId;
  locale: Locale;
  titleId: string;
  // The view of an app with a frame of its own; null without one.
  frameView: DemoView | null;
  texts: DemoContentTexts;
  effectsTexts: EffectsTexts;
}>;

// The code of the demo, or the news that it did not come.
function useDemoDownload(app: AppId) {
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [loaded, setLoaded] = useState<LoadedDemo | null>(null);

  useEffect(() => {
    let isWaiting = true;
    const limit = setTimeout(() => {
      isWaiting = false;
      setHasFailed(true);
    }, DOWNLOAD_LIMIT_MS);
    function stopWaiting() {
      isWaiting = false;
      clearTimeout(limit);
    }
    loadDemo(app)
      .then((demo) => {
        if (isWaiting) setLoaded(demo);
      })
      .catch((error: unknown) => {
        console.warn("The demo did not load", error);
        if (isWaiting) setHasFailed(true);
      })
      .finally(stopWaiting);
    return stopWaiting;
  }, [app, attempt]);

  function downloadAgain() {
    setHasFailed(false);
    setAttempt((previous) => previous + 1);
  }

  return { loaded, hasFailed, downloadAgain };
}

type DownloadNewsProps = Readonly<{
  hasFailed: boolean;
  texts: DemoContentTexts;
  onTryAgain: () => void;
}>;

function DownloadNews({ hasFailed, texts, onTryAgain }: DownloadNewsProps) {
  const loadingText = useSettledText(
    hasFailed ? "" : texts.loading,
    LOADING_TEXT_DELAY_MS,
  );

  return (
    <>
      {/* Empty from the start: a screen reader tells what changes in it. */}
      <p role="status" className="text-lg text-muted-foreground">
        {!hasFailed && loadingText}
      </p>
      {hasFailed && (
        <div role="alert" className="flex flex-col items-start gap-4">
          <p className="text-lg">{texts.failed}</p>
          <button
            type="button"
            onClick={onTryAgain}
            className="min-h-12 cursor-pointer rounded-full bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
          >
            {texts.tryAgain}
          </button>
        </div>
      )}
    </>
  );
}

export function DemoContent({
  app,
  locale,
  titleId,
  frameView,
  texts,
  effectsTexts,
}: DemoContentProps) {
  const effectsPanelId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const { loaded, hasFailed, downloadAgain } = useDemoDownload(app);
  // The place of the demo inside its frame.
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const hasFrame = frameView !== null;

  function tryAgain() {
    downloadAgain();
    // The button that had the focus is about to go away.
    contentRef.current?.focus();
  }

  const parts = loaded && (
    <>
      <loaded.DemoLanding />
      <loaded.Demo locale={locale} effectsTexts={effectsTexts} />
    </>
  );
  const demo = loaded && (
    <loaded.ReactionLayer app={app} locale={locale}>
      {hasFrame ? slot && createPortal(parts, slot) : parts}
    </loaded.ReactionLayer>
  );
  const content = (
    <div
      ref={contentRef}
      tabIndex={-1}
      onScroll={({ currentTarget }) => {
        // The button goes behind the bar: its panel would cross it.
        if (currentTarget.scrollTop > EFFECTS_BUTTON_TOP_PX)
          document.getElementById(effectsPanelId)?.hidePopover();
      }}
      // Named, because Try again leaves the focus here.
      role="group"
      aria-labelledby={titleId}
      // Relative: text hidden for screen readers stays inside, or it would make the dialog scroll too.
      className={`relative overflow-y-auto overscroll-contain outline-none ${hasFrame ? "h-full" : "min-h-0 flex-1"}`}
    >
      {/* A control at the edge of a narrow screen grows a little past it in a big reaction: the page must not get wider. */}
      <div className="page-width overflow-x-clip pt-3 pb-6 scene:pb-10">
        {/* In the content, so it leaves with the scroll and covers no control of the app. There from the start:
            nothing moves down when the demo arrives. The panel opens under the button (position-area); a browser
            without it shows the panel near the top. An app with a frame has the effects in a place of its own. */}
        {!hasFrame && (
          <EffectsButton
            texts={effectsTexts}
            panelId={effectsPanelId}
            className="mb-3 flex justify-end [anchor-name:--demo-effects]"
            panelClassName="inset-auto top-32 right-3 m-0 mt-2 [position-anchor:--demo-effects] [position-area:bottom_span-left] supports-[position-area:bottom]:inset-auto"
          />
        )}
        {hasFrame ? <div ref={setSlot} /> : demo}
        {loaded === null && (
          <DownloadNews
            hasFailed={hasFailed}
            texts={texts}
            onTryAgain={tryAgain}
          />
        )}
      </div>
    </div>
  );
  if (!hasFrame) return content;

  // The frame is a container, and in some browsers what is "fixed" inside a container has its place in it, not in the window.
  // The drawing of the reactions needs the window: it stays outside, and only the demo goes in.
  return (
    <>
      <div className="demo-app" data-view={frameView}>
        {content}
      </div>
      {demo}
    </>
  );
}
