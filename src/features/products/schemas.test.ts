import { describe, expect, it } from "vitest";
import productsFile from "../../../content/products.json";
import { APP_IDS } from "@/lib/app-ids";
import { productsSchema } from "./schemas";

// The products file with one entry changed: every other entry stays right.
function productsWith(position: number, change: Record<string, unknown>) {
  return productsFile.map((product, index) =>
    index === position ? { ...product, ...change } : product,
  );
}

function failurePaths(products: unknown) {
  const result = productsSchema.safeParse(products);
  return result.error?.issues.map(({ path }) => path.join(".")) ?? [];
}

describe("productsSchema", () => {
  it("AC-2, AC-3: the real file has the five apps, in the order of the page", () => {
    const products = productsSchema.parse(productsFile);

    expect(products.map(({ id }) => id)).toEqual([...APP_IDS]);
  });

  it("AC-3: a missing or blank translation fails with the entry's position", () => {
    expect(
      failurePaths(productsWith(1, { sentence: { en: "Only English" } })),
    ).toEqual(["1.sentence.pt"]);
    expect(
      failurePaths(productsWith(1, { audience: { en: "people", pt: " " } })),
    ).toEqual(["1.audience.pt"]);
  });

  it("AC-3: an unknown state fails with the entry's position", () => {
    expect(failurePaths(productsWith(2, { state: "soon" }))).toEqual([
      "2.state",
    ]);
  });

  it("AC-3: an unknown app fails with the entry's position", () => {
    expect(failurePaths(productsWith(3, { id: "walk" }))).toEqual(["3.id"]);
  });

  it("AC-3: an unknown field fails with the entry's position", () => {
    expect(failurePaths(productsWith(4, { price: 10 }))).toEqual(["4"]);
  });

  it("AC-2: a missing, repeated or misplaced app fails", () => {
    const [first, second, ...others] = productsFile;

    expect(failurePaths([second, first, ...others])).toEqual(["0.id", "1.id"]);
    expect(failurePaths(productsFile.slice(0, -1))).toContain("4.id");
    expect(failurePaths([...productsFile, first])).toEqual(["5.id"]);
  });

  it("AC-2: an address is accepted only when the app is available", () => {
    const href = "https://skills.okin.club";

    expect(failurePaths(productsWith(0, { href }))).toEqual(["0.href"]);
    expect(failurePaths(productsWith(0, { state: "available", href }))).toEqual(
      [],
    );
    expect(
      failurePaths(
        productsWith(0, { state: "available", href: "javascript:alert(1)" }),
      ),
    ).toEqual(["0.href"]);
  });
});
