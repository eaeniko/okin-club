import { z } from "zod";
import { APP_IDS } from "@/lib/app-ids";
import { localizedTextSchema } from "@/lib/localized-text";

// In the order the page shows the groups.
export const ROADMAP_STATES = ["doing", "planned", "done"] as const;

export const roadmapSchema = z.array(
  z.strictObject({
    // "okin" is the site itself, for what belongs to no single app.
    app: z.enum([...APP_IDS, "okin"]),
    state: z.enum(ROADMAP_STATES),
    title: localizedTextSchema,
    // What it means for the person, for the roadmap page.
    detail: localizedTextSchema,
  }),
);
