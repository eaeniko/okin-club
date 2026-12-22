import { z } from "zod";
import type { Locale } from "./locales";

const textSchema = z.string().trim().min(1);

// A text of a content file, in every language of the site: a missing translation fails the build.
export const localizedTextSchema = z.strictObject({
  en: textSchema,
  pt: textSchema,
} satisfies Record<Locale, typeof textSchema>);
