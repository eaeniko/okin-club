"use client";

import { useEffect, useId, useRef, useState, type ComponentProps } from "react";
import { EffectsButton } from "@/components/ui/effects-button";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { DEMO_LOADERS } from "./demo-registry";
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

export type EffectsTexts = ComponentProps<typeof EffectsButton>["texts"];

type LoadedDemo = Awaited<ReturnType<typeof loadDemo>>;

type DemoContentProps = Readonly<{
  app: AppId;
  locale: Locale;
  titleId: string;
  texts: DemoContentTexts;
  effectsTexts: EffectsTexts;
}>;

export function DemoContent({
  app,
  locale,
  titleId,
  texts,
  effectsTexts,
}: DemoContentProps) {
  const effectsPanelId = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [loaded, setLoaded] = useState<LoadedDemo | null>(null);

  const isLoading = loaded === null && !hasFailed;
  const loadingText = useSettledText(
    isLoading ? texts.loading : "",
    LOADING_TEXT_DELAY_MS,
  );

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

  function tryAgain() {
    setHasFailed(false);
    setAttempt((previous) => previous + 1);
    // The button that had the focus is about to go away.
    contentRef.current?.focus();
  }

  return (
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
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
    >
      {/* A control at the edge of a narrow screen grows a little past it in a big reaction: the page must not get wider. */}
      <div className="page-width overflow-x-clip pt-3 pb-6 scene:pb-10">
        {/* In the content, so it leaves with the scroll and covers no control of the app. There from the start:
            nothing moves down when the demo arrives. The panel opens under the button (position-area); a browser
            without it shows the panel near the top. */}
        <EffectsButton
          texts={effectsTexts}
          panelId={effectsPanelId}
          className="mb-3 flex justify-end [anchor-name:--demo-effects]"
          panelClassName="inset-auto top-32 right-3 m-0 mt-2 [position-anchor:--demo-effects] [position-area:bottom_span-left] supports-[position-area:bottom]:inset-auto"
        />
        {loaded && (
          <loaded.ReactionLayer app={app} locale={locale}>
            <loaded.DemoLanding />
            <loaded.Demo locale={locale} />
          </loaded.ReactionLayer>
        )}
        {/* Empty from the start: a screen reader tells what changes in it. */}
        {loaded === null && (
          <p role="status" className="text-lg text-muted-foreground">
            {isLoading && loadingText}
          </p>
        )}
        {hasFailed && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-lg">{texts.failed}</p>
            <button
              type="button"
              onClick={tryAgain}
              className="min-h-12 cursor-pointer rounded-full bg-product-button px-6 font-semibold text-on-product transition-colors hover:bg-foreground hover:text-background"
            >
              {texts.tryAgain}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
