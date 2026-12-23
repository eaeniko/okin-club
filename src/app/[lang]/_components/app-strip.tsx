import { APP_IDS, type AppId } from "@/lib/app-ids";

type AppStripProps = Readonly<{ words: Record<AppId, string> }>;

// One word per app, each in its app's color, crossing the page as it scrolls. Only a drawing: the apps above
// already say all of it.
export function AppStrip({ words }: AppStripProps) {
  return (
    <div aria-hidden="true" className="full-bleed overflow-clip">
      <p className="scroll-strip flex w-max gap-x-10 font-brand text-[clamp(3rem,10vw,8rem)] leading-tight font-extrabold whitespace-nowrap">
        {APP_IDS.map((app) => (
          <span key={app} data-app={app} className="outlined-word">
            {words[app]}
          </span>
        ))}
      </p>
    </div>
  );
}
