import { useEffect, useRef } from "react";
import { Oki } from "@/components/ui/oki";
import { APP_IDS } from "@/lib/app-ids";
import { startRain } from "./rain-motion";
import { SIDE_DRAWINGS } from "./side-drawings";

const BODY =
  "rain-body absolute top-0 left-0 rounded-full will-change-transform";
const DOTS = [
  "size-5 scene:size-8",
  "size-7 scene:size-11",
  "size-4 scene:size-6",
];

// Everything that falls. Only for the eye and the mouse, so it is hidden from a screen reader and takes no focus.
export function RainScene() {
  const pitRef = useRef<HTMLDivElement>(null);

  useEffect(() => (pitRef.current ? startRain(pitRef.current) : undefined), []);

  return (
    <div
      ref={pitRef}
      aria-hidden="true"
      className="absolute inset-0 touch-pan-y overflow-clip select-none"
    >
      {APP_IDS.map((app) => (
        <div
          key={app}
          data-stands-up
          className={`${BODY} size-24 cursor-grab active:cursor-grabbing scene:size-44`}
        >
          {/* The hexagon as wide as its round body: the costume goes past it. */}
          <Oki
            costume={app}
            className="absolute -top-[14%] -left-[20%] w-[140%]"
          />
        </div>
      ))}
      {APP_IDS.map((app) =>
        SIDE_DRAWINGS[app].map((drawing, order) => (
          <svg
            key={`${app}-${String(order)}`}
            data-app={app}
            viewBox="0 0 100 100"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`${BODY} size-13 overflow-visible scene:size-24`}
          >
            {drawing}
          </svg>
        )),
      )}
      {APP_IDS.map((app) =>
        DOTS.map((size) => (
          <div
            key={`${app}-${size}`}
            data-app={app}
            className={`${BODY} ${size} bg-product`}
          />
        )),
      )}
      {/* What falls comes out of the dark, not out of a line. */}
      <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-background to-transparent" />
    </div>
  );
}
