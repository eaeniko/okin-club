import { Oki } from "@/components/ui/oki";
import { APP_IDS } from "@/lib/app-ids";

// The five Okis standing on the footer: what the end of the page has without the rain.
export function RainRow() {
  return (
    <div
      aria-hidden="true"
      className="rain-row page-width flex h-full items-end justify-between gap-2"
    >
      {APP_IDS.map((app) => (
        <Oki key={app} costume={app} className="w-[17%] max-w-44" />
      ))}
    </div>
  );
}
