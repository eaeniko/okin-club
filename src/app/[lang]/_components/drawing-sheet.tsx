import type { ComponentType } from "react";
import { APP_IDS, type AppId } from "@/lib/app-ids";
import { DRAWING_ORDERS, drawingId } from "@/lib/drawing-files";
import { CapsuleClip, CREATORS_DRAWINGS } from "./drawings/creators-drawings";
import { FORUM_DRAWINGS } from "./drawings/forum-drawings";
import { LIT_DRAWINGS } from "./drawings/lit-drawings";
import { SKILLS_DRAWINGS } from "./drawings/skills-drawings";
import { TRACKER_DRAWINGS } from "./drawings/tracker-drawings";

const DRAWINGS: Record<AppId, readonly [ComponentType, ComponentType]> = {
  skills: SKILLS_DRAWINGS,
  lit: LIT_DRAWINGS,
  tracker: TRACKER_DRAWINGS,
  forum: FORUM_DRAWINGS,
  creators: CREATORS_DRAWINGS,
};

// The ten drawings, written once in the page; app-drawing.tsx shows them. Each in a square of 200, with the light from
// the top left. No size instead of "display: none", which would turn off the clip.
export function DrawingSheet() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <CapsuleClip />
      {APP_IDS.map((app) =>
        DRAWING_ORDERS.map((order) => {
          const Drawing = DRAWINGS[app][order];
          return (
            // A little of the popcorn and of the film goes past the square.
            <symbol
              key={drawingId(app, order)}
              id={drawingId(app, order)}
              overflow="visible"
            >
              <Drawing />
            </symbol>
          );
        }),
      )}
    </svg>
  );
}
