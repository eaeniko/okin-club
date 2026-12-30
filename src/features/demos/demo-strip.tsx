import { useId, type Ref } from "react";
import { DEMO_VIEWS, type DemoView } from "./demo-view";

const VIEW_ICONS: Record<DemoView, string> = {
  computer: "M2 3h12v8H2zM6 14h4",
  phone: "M5 1.5h6v13H5zM7.5 12h1",
};

export type DemoStripTexts = Readonly<{
  // The long one, and the switch, only where there is room for them.
  notice: string;
  longNotice: string;
  view: string;
  views: Record<DemoView, string>;
}>;

type ViewSwitchProps = Readonly<{
  texts: DemoStripTexts;
  view: DemoView;
  onView: (view: DemoView) => void;
}>;

function ViewSwitch({ texts, view, onView }: ViewSwitchProps) {
  const groupName = useId();

  return (
    <fieldset className="hidden text-sm lg:block">
      <legend className="sr-only">{texts.view}</legend>
      <div className="flex rounded-xl bg-background px-1">
        {DEMO_VIEWS.map((option) => (
          <label
            key={option}
            className="group relative flex min-h-11 cursor-pointer items-center"
          >
            <input
              type="radio"
              name={groupName}
              value={option}
              checked={option === view}
              onChange={() => {
                onView(option);
              }}
              className="peer absolute inset-x-0 inset-y-1 cursor-pointer appearance-none rounded-lg"
            />
            <span className="relative flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-muted-foreground group-hover:text-foreground peer-checked:bg-foreground peer-checked:text-background peer-checked:forced-selected">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-4 fill-none stroke-current stroke-[1.5]"
              >
                <path d={VIEW_ICONS[option]} />
              </svg>
              {texts.views[option]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type DemoStripProps = ViewSwitchProps &
  Readonly<{
    titleId: string;
    title: string;
    descriptionId: string;
    description: string;
    closeRef: Ref<HTMLButtonElement>;
    closeText: string;
    onClose: () => void;
  }>;

// The strip of the site over an app: what is below it belongs to the app. Its height is in demo-frame.css, because the frame
// and the panels start where it ends.
export function DemoStrip({
  texts,
  view,
  onView,
  titleId,
  title,
  descriptionId,
  description,
  closeRef,
  closeText,
  onClose,
}: DemoStripProps) {
  return (
    <div className="demo-strip relative flex flex-none items-center gap-2 bg-card pl-3 lg:gap-4 lg:pr-2 lg:pl-5">
      {/* The app has its name in its own header. */}
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>
      <p id={descriptionId} className="sr-only">
        {description}
      </p>
      <p className="min-w-0 flex-1 text-sm leading-tight text-muted-foreground max-[19rem]:text-xs/[1.15]">
        <span className="lg:hidden">{texts.notice}</span>
        <span className="hidden lg:inline">{texts.longNotice}</span>
      </p>
      <ViewSwitch texts={texts} view={view} onView={onView} />
      <button
        ref={closeRef}
        type="button"
        aria-label={closeText}
        onClick={onClose}
        className="grid size-11 flex-none cursor-pointer place-items-center rounded-xl -outline-offset-4 transition-colors hover:bg-secondary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-5 fill-none stroke-current stroke-[1.5]"
        >
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
    </div>
  );
}
