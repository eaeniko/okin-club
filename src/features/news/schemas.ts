import { z } from "zod";
import { localizedTextSchema } from "@/lib/localized-text";

export const newsSchema = z.array(
  z.strictObject({
    date: z.iso.date(),
    title: localizedTextSchema,
  }),
);
