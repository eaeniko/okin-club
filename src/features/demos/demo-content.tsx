"use client";

import { useEffect, useRef, useState } from "react";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { DEMO_LOADERS } from "./demo-registry";

// The effects come with the demo, so the page itself does not carry them.
async function loadDemo(app: AppId) {
  const [{ default: Demo }, { ReactionLayer }] = await Promise.all([
    DEMO_LOADERS[app](),
    import("@/components/ui/reaction-layer"),
  ]);
  return { Demo, ReactionLayer };
}

export type DemoContentTexts = Readonly<{ failed: string; tryAgain: string }>;

type LoadedDemo = Awaited<ReturnType<typeof loadDemo>>;

type DemoContentProps = Readonly<{
  app: AppId;
  locale: Locale;
  texts: DemoContentTexts;
}>;

export function DemoContent({ app, locale, texts }: DemoContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [loaded, setLoaded] = useState<LoadedDemo | null>(null);

  useEffect(() => {
    let isOpen = true;
    loadDemo(app)
      .then((demo) => {
        if (isOpen) setLoaded(demo);
      })
      .catch((error: unknown) => {
        console.warn("The demo did not load", error);
        if (isOpen) setHasFailed(true);
      });
    return () => {
      isOpen = false;
    };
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
      aria-busy={loaded === null && !hasFailed}
      // Relative: text hidden for screen readers stays inside, or it would make the dialog scroll too.
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
    >
      <div className="page-width py-6 scene:py-10">
        {loaded && (
          <loaded.ReactionLayer locale={locale}>
            <loaded.Demo locale={locale} />
          </loaded.ReactionLayer>
        )}
        {hasFailed && (
          <div role="alert" className="flex flex-col items-start gap-4">
            <p className="text-lg">{texts.failed}</p>
            <button
              type="button"
              onClick={tryAgain}
              className="min-h-12 cursor-pointer rounded-full bg-product px-6 font-semibold text-on-product transition-colors hover:bg-foreground"
            >
              {texts.tryAgain}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
