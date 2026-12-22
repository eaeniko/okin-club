import "server-only";
import roadmapFile from "../../../../content/roadmap.json";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { ROADMAP_STATES, roadmapSchema } from "../schemas";

export type RoadmapGroup = {
  state: (typeof ROADMAP_STATES)[number];
  items: { app: AppId | "okin"; title: string }[];
};

// Read when the module loads: a wrong file breaks the build, not a visit.
const ROADMAP = roadmapSchema.parse(roadmapFile);

export function getRoadmap(locale: Locale): RoadmapGroup[] {
  return ROADMAP_STATES.map((state) => ({
    state,
    items: ROADMAP.filter((entry) => entry.state === state).map(
      ({ app, title }) => ({ app, title: title[locale] }),
    ),
  }));
}
