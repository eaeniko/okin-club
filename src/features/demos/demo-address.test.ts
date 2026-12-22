import { describe, expect, it } from "vitest";
import { APP_IDS } from "@/lib/app-ids";
import { demoFromHash } from "./demo-address";

describe("demoFromHash", () => {
  it.each(APP_IDS)("AC-8: #try-%s opens that demo", (app) => {
    expect(demoFromHash(`#try-${app}`)).toBe(app);
  });

  it.each([
    "",
    "#",
    "#try-",
    "#try-x",
    "#lit",
    "try-lit",
    "#try-LIT",
    "#try-lit-2",
    "#x#try-lit",
    "#try-toString",
  ])("AC-8: %j opens nothing", (hash) => {
    expect(demoFromHash(hash)).toBeNull();
  });
});
