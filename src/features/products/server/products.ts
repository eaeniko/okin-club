import "server-only";
import type { z } from "zod";
import productsFile from "../../../../content/products.json";
import type { Locale } from "@/lib/locales";
import { productsSchema } from "../schemas";

type ProductEntry = z.infer<typeof productsSchema>[number];

export type Product = Omit<ProductEntry, "sentence" | "audience"> & {
  sentence: string;
  audience: string;
};

// Read when the module loads: a wrong file breaks the build, not a visit.
const PRODUCTS = productsSchema.parse(productsFile);

export function getProducts(locale: Locale): Product[] {
  return PRODUCTS.map((product) => ({
    ...product,
    sentence: product.sentence[locale],
    audience: product.audience[locale],
  }));
}
