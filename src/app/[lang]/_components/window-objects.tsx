import type { AppId } from "@/lib/app-ids";
import { AppDrawing } from "./app-drawing";

const SHAPE = "window-object absolute bottom-[calc(100%-0.3125rem)]";

// The two things of an app on the top edge of its window, where the screen has no room for them on its sides
// (side-objects.tsx). The link around them has to be "relative". app-section.tsx keeps their room free.
export function WindowObjects({ app }: Readonly<{ app: AppId }>) {
  return (
    <div aria-hidden="true" className="pointer-events-none min-[90rem]:hidden">
      <AppDrawing app={app} order={0} className={`${SHAPE} right-1.5 w-23.5`} />
      <AppDrawing
        app={app}
        order={1}
        className={`${SHAPE} window-object-late right-22 w-14 max-[24rem]:hidden`}
      />
    </div>
  );
}
