import { APP_LINKS } from "../links";
import { HEXAGON_PATH, OpenEyes } from "./character-shapes";
import { Oki } from "./oki";

function SleepingApp() {
  return (
    <svg
      aria-hidden="true"
      viewBox="16 12 88 96"
      className="w-full max-w-18 fill-none scene:max-w-none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={HEXAGON_PATH}
        className="stroke-border"
        strokeWidth="2.6"
        strokeDasharray="8 8"
      />
      <g className="app-eyes-closed stroke-brand-asleep" strokeWidth="4.5">
        <path d="M43 62Q49 69 55 62" />
        <path d="M65 62Q71 69 77 62" />
      </g>
      <OpenEyes className="app-eyes-open fill-brand-awake" />
    </svg>
  );
}

// On a wide screen the list covers the whole row and leaves the middle column to the Oki. Two columns
// only below 19rem: a phone zoomed in, or with a much larger font.
export function AppCrew({ label }: Readonly<{ label: string }>) {
  return (
    <div className="scene grid w-full grid-cols-[repeat(2,minmax(0,4.75rem))] items-end justify-center gap-x-3 gap-y-5 min-[19rem]:grid-cols-[repeat(4,minmax(0,4.75rem))] scene:grid-cols-[repeat(2,minmax(0,6.75rem))_11.875rem_repeat(2,minmax(0,6.75rem))] scene:gap-7">
      <Oki className="col-span-full w-38.5 justify-self-center scene:col-span-1 scene:col-start-3 scene:row-start-1 scene:mb-8.5 scene:w-full" />
      <ul
        aria-label={label}
        className="col-span-full grid grid-cols-subgrid gap-y-5 scene:row-start-1"
      >
        {APP_LINKS.map(({ name, href }) => (
          <li key={name} className="app scene:nth-3:col-start-4">
            <a
              href={href}
              className="app-link flex flex-col items-center gap-2.5 rounded-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <SleepingApp />
              <span>{name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
