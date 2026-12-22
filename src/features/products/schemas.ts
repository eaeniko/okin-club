import { z } from "zod";
import { APP_IDS } from "@/lib/app-ids";
import { localizedTextSchema } from "@/lib/localized-text";

const productSchema = z
  .strictObject({
    id: z.enum(APP_IDS),
    name: z.string().trim().min(1),
    state: z.enum(["available", "in-development", "planned"]),
    sentence: localizedTextSchema,
    audience: localizedTextSchema,
    href: z.url({ protocol: /^https$/ }).optional(),
  })
  .refine(({ state, href }) => state === "available" || href === undefined, {
    path: ["href"],
    error: "Only an available app has an address",
  });

// The page shows the products in the order of the file, so the file follows APP_IDS.
export const productsSchema = z
  .array(productSchema)
  .superRefine((products, context) => {
    const positions = Math.max(products.length, APP_IDS.length);
    for (let index = 0; index < positions; index += 1) {
      const expectedId = APP_IDS[index];
      if (products[index]?.id !== expectedId) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Expected ${expectedId ?? "no more apps"} here`,
        });
      }
    }
  });
