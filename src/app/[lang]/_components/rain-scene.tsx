import { useLayoutEffect, useRef } from "react";
import { Oki } from "@/components/ui/oki";
import { APP_IDS } from "@/lib/app-ids";
import { DRAWING_ORDERS } from "@/lib/drawing-files";
import { AppDrawing } from "./app-drawing";
import { startRain } from "./rain-motion";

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

  // Before the first picture: everything starts above the pit.
  useLayoutEffect(
    () => (pitRef.current ? startRain(pitRef.current) : undefined),
    [],
  );

  return (
    <div
      ref={pitRef}
      aria-hidden="true"
      className="absolute inset-0 touch-manipulation overflow-clip select-none"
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
        DRAWING_ORDERS.map((order) => (
          <AppDrawing
            key={`${app}-${String(order)}`}
            app={app}
            order={order}
            data-app={app}
            className={`${BODY} size-13 scene:size-24`}
          />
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
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-background to-transparent" />
    </div>
  );
}
