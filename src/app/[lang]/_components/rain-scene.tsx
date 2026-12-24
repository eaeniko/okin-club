import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { APP_IDS } from "@/lib/app-ids";
import { DRAWING_ORDERS } from "@/lib/drawing-files";
import { AppDrawing } from "./app-drawing";
import { watchFloor } from "./floor-watch";
import { startRain } from "./rain-motion";

const BODY =
  "rain-body absolute top-0 left-0 rounded-full will-change-transform";
const DOTS = [
  "size-5 scene:size-8",
  "size-7 scene:size-11",
  "size-4 scene:size-6",
];

export type RainSceneProps = Readonly<{
  pitRef: RefObject<HTMLElement | null>;
  // How many times the button was pressed since Anime is on.
  pours: number;
}>;

// Everything that falls, over the Okis that are already in the pit.
export function RainScene({ pitRef, pours }: RainSceneProps) {
  const rainRef = useRef<ReturnType<typeof startRain>>(null);
  const floorRef = useRef<HTMLDivElement>(null);

  // Before the first picture: everything starts above the pit.
  useLayoutEffect(() => {
    if (!pitRef.current) return;
    const rain = startRain(pitRef.current);
    rainRef.current = rain;
    return rain.stop;
  }, [pitRef]);

  // The first press of the button ends the wait for the floor.
  useEffect(() => {
    const { current: rain } = rainRef;
    if (!rain || !floorRef.current) return;
    if (pours === 0) return watchFloor(floorRef.current, rain.pour);
    rain.pour();
  }, [pours]);

  return (
    <>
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
      <div
        ref={floorRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
      />
    </>
  );
}
