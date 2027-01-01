"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type Ref,
} from "react";
import { Oki } from "@/components/ui/oki";
import type { AppId } from "@/lib/app-ids";
import { LANGUAGE_TAGS, type Locale } from "@/lib/locales";
import {
  currentDemo,
  leaveDemoAddress,
  returnFocusToOpener,
  subscribeToDemo,
} from "./demo-address";
import { DemoContent, type DemoContentTexts } from "./demo-content";
import { APPS_WITH_FRAME, type EffectsTexts } from "./demo-registry";
import { DemoStrip, type DemoStripTexts } from "./demo-strip";
import type { DemoView } from "./demo-view";

type DemoStageProps = Readonly<{
  locale: Locale;
  appNames: Partial<Record<AppId, string>>;
  texts: DemoContentTexts &
    Readonly<{ notice: string; close: string; strip: DemoStripTexts }>;
  effectsTexts: EffectsTexts;
}>;

type DemoBarProps = Readonly<{
  app: AppId;
  titleId: string;
  title: string;
  descriptionId: string;
  notice: string;
  closeRef: Ref<HTMLButtonElement>;
  closeText: string;
  onClose: () => void;
}>;

function DemoBar({
  app,
  titleId,
  title,
  descriptionId,
  notice,
  closeRef,
  closeText,
  onClose,
}: DemoBarProps) {
  return (
    <div className="flex-none border-b border-border bg-card">
      <div className="page-width flex items-center gap-3 py-2 max-[19rem]:gap-1">
        <Oki costume={app} className="w-10 flex-none max-[19rem]:hidden" />
        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            className="font-brand text-lg leading-tight font-extrabold max-[19rem]:text-sm"
          >
            {title}
          </h2>
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {notice}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="min-h-11 flex-none cursor-pointer rounded-full border border-transparent bg-secondary px-5 font-semibold max-[19rem]:px-2 transition-colors hover:bg-foreground hover:text-background"
        >
          {closeText}
        </button>
      </div>
    </div>
  );
}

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
  const descriptionId = useId();
  const [view, setView] = useState<DemoView>("computer");
  const hasFrame = APPS_WITH_FRAME.includes(app);

  useEffect(() => {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  }, []);

  const shared = {
    titleId,
    title: appNames[app] ?? "",
    descriptionId,
    closeRef,
    closeText: texts.close,
    onClose: () => dialogRef.current?.close(),
  };

  return (
    <dialog
      ref={dialogRef}
      data-app={app}
      lang={LANGUAGE_TAGS[locale]}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Esc closes the dialog by itself: the address follows it. React also hands over the close of a dialog inside the demo.
      onClose={(event) => {
        if (event.target === event.currentTarget) leaveDemoAddress();
      }}
      className={`demo-dialog m-0 h-dvh max-h-none w-full max-w-none flex-col bg-background text-foreground open:flex ${hasFrame ? "framed-demo" : ""}`}
    >
      {hasFrame ? (
        <DemoStrip
          {...shared}
          description={texts.notice}
          texts={texts.strip}
          view={view}
          onView={setView}
        />
      ) : (
        <DemoBar {...shared} app={app} notice={texts.notice} />
      )}
      <DemoContent
        app={app}
        locale={locale}
        titleId={titleId}
        frameView={hasFrame ? view : null}
        texts={texts}
        effectsTexts={effectsTexts}
      />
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
