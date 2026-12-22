import "server-only";
import roadmapFile from "../../../../content/roadmap.json";
import type { AppId } from "@/lib/app-ids";
import type { Locale } from "@/lib/locales";
import { ROADMAP_STATES, roadmapSchema } from "../schemas";

export type RoadmapState = (typeof ROADMAP_STATES)[number];
export type RoadmapItem = {
  app: AppId | "okin";
  title: string;
  detail: string;
};
export type RoadmapGroup = { state: RoadmapState; items: RoadmapItem[] };

// Read when the module loads: a wrong file breaks the build, not a visit.
const ROADMAP = roadmapSchema.parse(roadmapFile);

export function getRoadmapItems(
  locale: Locale,
  wanted: RoadmapState,
): RoadmapItem[] {
  return ROADMAP.filter(({ state }) => state === wanted).map(
    ({ app, title, detail }) => ({
      app,
      title: title[locale],
      detail: detail[locale],
    }),
  );
}

export function getRoadmap(locale: Locale): RoadmapGroup[] {
  return ROADMAP_STATES.map((state) => ({
    state,
    items: getRoadmapItems(locale, state),
  }));
}
