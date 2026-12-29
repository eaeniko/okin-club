import { useState } from "react";
import { createRoot } from "react-dom/client";
import { EffectsControl } from "../../../src/components/ui/effects-control";
import {
  ReactionLayer,
  useReaction,
} from "../../../src/components/ui/reaction-layer";
import { CreateMenu } from "../../../src/features/demos/create-menu";
import { DemoLanding } from "../../../src/features/demos/demo-landing";
import { DemoPanel } from "../../../src/features/demos/demo-panel";
import {
  DEMO_LOADERS,
  type DemoRootProps,
} from "../../../src/features/demos/demo-registry";
import { DemoStage } from "../../../src/features/demos/demo-stage";
import { DemoTabs } from "../../../src/features/demos/demo-tabs";

// The smallest app that uses the pieces every app shares, inside the real stage of the demos. Only the tests have it:
// open-sample-app.ts builds it and puts it in the place of the page.
const EFFECTS_TEXTS = {
  label: "Effects",
  anime: "Anime",
  simple: "Simple",
  paused: "Paused",
};
const LINE_COUNT = 40;
const LINES = Array.from(
  { length: LINE_COUNT },
  (_, index) => `Line ${String(index + 1)}`,
);

const SCREENS = ["today", "notes", "achievements"] as const;
type Screen = (typeof SCREENS)[number];
const SCREEN_NAMES: Record<Screen, string> = {
  today: "Today",
  notes: "Notes",
  achievements: "Achievements",
};

function Icon({ path }: Readonly<{ path: string }>) {
  return (
    <svg viewBox="0 0 24 24" className="fill-none stroke-current stroke-2">
      <path d={path} />
    </svg>
  );
}

const SCREEN_ICONS = {
  today: <Icon path="M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 1v2M12 21v2" />,
  notes: <Icon path="M4 20l1-5L16 4l4 4L9 19z" />,
  achievements: <Icon path="M7 3h10v6a5 5 0 0 1-10 0zM12 14v6M8 21h8" />,
};
const ITEMS = [
  { id: "short", name: "New task", icon: <Icon path="M5 13l4 4L19 7" /> },
  { id: "tall", name: "New note", icon: SCREEN_ICONS.notes },
];

type PanelName = "short" | "tall";

function PanelContent({ name }: Readonly<{ name: PanelName }>) {
  const react = useReaction();
  const [typed, setTyped] = useState("");

  return (
    <>
      <input
        aria-label="Name"
        data-panel-focus
        value={typed}
        onChange={({ target }) => {
          setTyped(target.value);
        }}
        className="min-h-12 w-full rounded-2xl border border-brand-outline bg-card px-4"
      />
      <button
        type="button"
        onClick={({ currentTarget }) => {
          react(currentTarget, {
            kind: "complete",
            gain: "+1",
            message: "One rest day used.",
          });
        }}
        className="mt-4 min-h-12 rounded-xl bg-secondary px-5"
      >
        Use a rest day
      </button>
      {name === "tall" && LINES.map((line) => <p key={line}>{line}</p>)}
    </>
  );
}

function SampleApp({ locale }: DemoRootProps) {
  const [panel, setPanel] = useState<PanelName | null>(null);
  const [hasLeaving, setHasLeaving] = useState(true);
  const [screen, setScreen] = useState<Screen>("today");
  const open = (name: PanelName) => () => {
    setPanel(name);
  };

  return (
    <>
      <DemoTabs
        look="app"
        label="Screens"
        tabs={SCREENS}
        names={SCREEN_NAMES}
        icons={SCREEN_ICONS}
        foot={<p>Two left. Which one is easier?</p>}
        chosen={screen}
        onChoose={setScreen}
      >
        <div className="flex items-center justify-between gap-4">
          <h3
            data-screen-title
            tabIndex={-1}
            className="font-brand text-heading"
          >
            {SCREEN_NAMES[screen]}
          </h3>
          <CreateMenu
            label="Create"
            closeText="Close"
            items={ITEMS}
            onChoose={(id) => {
              setPanel(id === "tall" ? "tall" : "short");
            }}
          />
        </div>
        <button type="button" onClick={open("short")}>
          Open a panel
        </button>{" "}
        <button type="button" onClick={open("tall")}>
          Open a tall panel
        </button>{" "}
        {hasLeaving && (
          <button
            type="button"
            onClick={() => {
              setHasLeaving(false);
              setPanel("short");
            }}
          >
            Open and leave
          </button>
        )}
        {screen === "today" &&
          LINES.map((line) => (
            <p key={line} className="text-xl font-semibold text-foreground">
              {line} of the list, long enough to go under what floats over it{" "}
              <button type="button">Mark {line}</button>
            </p>
          ))}
      </DemoTabs>
      {panel && (
        <DemoPanel
          app="lit"
          locale={locale}
          title="New task"
          closeText="Close the panel"
          onClose={() => {
            setPanel(null);
          }}
        >
          <PanelContent name={panel} />
        </DemoPanel>
      )}
    </>
  );
}

function SamplePage() {
  return (
    <>
      <EffectsControl texts={EFFECTS_TEXTS} />
      <a href="#try-lit">Try the sample</a>
      {/* The page behind scrolls, as the landing does. */}
      <div style={{ height: "300vh" }} />
      <DemoStage
        locale="en"
        appNames={{ lit: "Sample" }}
        effectsTexts={EFFECTS_TEXTS}
        texts={{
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
        }}
      />
    </>
  );
}

DEMO_LOADERS.lit = () =>
  Promise.resolve({ default: SampleApp, ReactionLayer, DemoLanding });

const root = document.getElementById("root");
if (root) createRoot(root).render(<SamplePage />);
