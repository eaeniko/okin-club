import type { AppId } from "@/lib/app-ids";
import { SIDE_DRAWINGS } from "./side-drawings";

const SHAPE =
  "side-object absolute w-[clamp(6.5rem,calc((100cqw-71.5rem)*0.34),16rem)]";

// Only where the screen has room to spare beside the page. Half out of the screen, one on each side of the section
// around them, which has to be "relative".
export function SideObjects({ app }: Readonly<{ app: AppId }>) {
  const [left, right] = SIDE_DRAWINGS[app];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[100cqw] -translate-x-1/2 overflow-x-clip min-[90rem]:block"
    >
      <svg
        viewBox="0 0 100 100"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${SHAPE} top-[8%] -left-8`}
      >
        {left}
      </svg>
      <svg
        viewBox="0 0 100 100"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${SHAPE} -right-8 bottom-[8%] [--side-turn:-1]`}
      >
        {right}
      </svg>
    </div>
  );
}
