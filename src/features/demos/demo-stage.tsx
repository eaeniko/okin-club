"use client";

import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { EffectsControl } from "@/components/ui/effects-control";
import { Oki } from "@/components/ui/oki";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import {
  currentDemo,
  leaveDemoAddress,
  returnFocusToOpener,
  subscribeToDemo,
} from "./demo-address";
import { DemoContent, type DemoContentTexts } from "./demo-content";

type DemoStageProps = Readonly<{
  locale: Locale;
  appNames: Partial<Record<AppId, string>>;
  texts: DemoContentTexts & Readonly<{ notice: string; close: string }>;
  effectsTexts: ComponentProps<typeof EffectsControl>["texts"];
}>;

function DemoDialog({
  app,
  locale,
  appNames,
  texts,
  effectsTexts,
}: DemoStageProps & Readonly<{ app: AppId }>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const noticeId = useId();

  useEffect(() => {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      data-app={app}
      aria-labelledby={titleId}
      aria-describedby={noticeId}
      // Esc closes the dialog by itself: the address follows it.
      onClose={leaveDemoAddress}
      className="demo-dialog m-0 h-dvh max-h-none w-full max-w-none flex-col bg-background text-foreground open:flex"
    >
      <div className="flex-none border-b border-border bg-card">
        <div className="page-width flex flex-wrap items-center gap-x-2 gap-y-1 py-2 lg:gap-x-6">
          <div className="flex flex-auto items-center gap-3">
            <Oki costume={app} className="w-10 flex-none max-[19rem]:hidden" />
            <h2
              id={titleId}
              className="font-brand text-lg font-extrabold max-[19rem]:text-sm"
            >
              {appNames[app]}
            </h2>
          </div>
          <div className="order-1 flex w-full flex-wrap items-center gap-x-6 gap-y-1 lg:order-none lg:w-auto">
            <p id={noticeId} className="text-sm text-muted-foreground">
              {texts.notice}
            </p>
            <EffectsControl texts={effectsTexts} />
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="min-h-11 cursor-pointer rounded-full border border-transparent bg-secondary px-5 font-semibold max-[19rem]:px-2 transition-colors hover:bg-foreground hover:text-background"
          >
            {texts.close}
          </button>
        </div>
      </div>
      <DemoContent app={app} locale={locale} titleId={titleId} texts={texts} />
    </dialog>
  );
}

// The address says which demo is open, so a link, Back and a shared address all do the same thing.
export function DemoStage(props: DemoStageProps) {
  const app = useSyncExternalStore(subscribeToDemo, currentDemo, () => null);

  useEffect(() => {
    if (app === null) return;
    return () => {
      if (currentDemo() === null) returnFocusToOpener();
    };
  }, [app]);

  // The key gives each demo its own dialog: a new one always starts over.
  return app && <DemoDialog key={app} app={app} {...props} />;
}
