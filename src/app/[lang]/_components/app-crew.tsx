import type { CostumeName } from "@/components/ui/oki-costumes";
import { Oki } from "@/components/ui/oki";
import { APP_LINKS } from "../links";

const COSTUMES: Record<string, CostumeName> = {
  Skills: "skills",
  Forum: "forum",
  Tracker: "tracker",
  LIT: "lit",
};

// On a wide screen the list covers the whole row and leaves the middle column to the Oki. Two columns
// only below 19rem: a phone zoomed in, or with a much larger font.
export function AppCrew({ label }: Readonly<{ label: string }>) {
  return (
    <div className="grid w-full grid-cols-[repeat(2,minmax(0,4.75rem))] items-end justify-center gap-x-3 gap-y-5 min-[19rem]:grid-cols-[repeat(4,minmax(0,4.75rem))] scene:grid-cols-[repeat(2,minmax(0,6.75rem))_11.875rem_repeat(2,minmax(0,6.75rem))] scene:gap-7">
      <Oki
        costume="base"
        className="col-span-full w-38.5 justify-self-center scene:col-span-1 scene:col-start-3 scene:row-start-1 scene:mb-8.5 scene:w-full"
      />
      <ul
        aria-label={label}
        className="col-span-full grid grid-cols-subgrid gap-y-5 scene:row-start-1"
      >
        {APP_LINKS.map(({ name, href }) => (
          <li key={name} className="scene:nth-3:col-start-4">
            <a
              href={href}
              className="flex flex-col items-center gap-2.5 rounded-lg font-medium text-muted-foreground hover:text-foreground"
            >
              <Oki costume={COSTUMES[name] ?? "base"} className="w-full" />
              <span>{name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
