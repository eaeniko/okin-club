import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readShippedPolicy } from "../../scripts/shipped-policy.mjs";

const hashOf = (letter: string) => `'sha256-${letter.repeat(42)}+='`;
const HASH = hashOf("a");
const HASHES_BY_PAGE = {
  "/": [hashOf("b")],
  "/pt": [hashOf("c")],
  "/roadmap": [hashOf("d")],
  "/pt/roadmap": [hashOf("e")],
  "/th": [hashOf("f")],
};
const SCRIPT_HASHES = { anyAddress: [HASH], byPage: HASHES_BY_PAGE };
const { existsSync, readFileSync } = vi.hoisted(() => ({
  existsSync: vi.fn(),
  readFileSync: vi.fn(),
}));
vi.mock("node:fs", () => ({ existsSync, readFileSync }));

// next.config.ts reads the file of the build when it is imported.
async function loadConfig(scriptHashes?: unknown) {
  existsSync.mockReturnValue(scriptHashes !== undefined);
  readFileSync.mockReturnValue(
    JSON.stringify({ buildId: "build", scriptHashes }),
  );
  const { default: nextConfig } = await import("../../next.config");
  return nextConfig(PHASE_PRODUCTION_BUILD);
}

async function loadHeaderRules(scriptHashes?: unknown) {
  const config = await loadConfig(scriptHashes);
  return (await config.headers?.()) ?? [];
}

afterEach(() => {
  vi.resetModules();
});

describe("next.config.ts", () => {
  it("AC-23: the pages get the hashes, and the files of the build a policy without them", async () => {
    const rules = await loadHeaderRules(SCRIPT_HASHES);

    const pagePolicy = readShippedPolicy(rules, "/pt");
    const filePolicy = readShippedPolicy(rules, "/_next/static/a.js");

    const [pageHash = ""] = HASHES_BY_PAGE["/pt"];
    expect(pagePolicy).toContain(`script-src 'self' ${pageHash};`);
    expect(filePolicy).toBe(pagePolicy?.replace(` ${pageHash}`, ""));
  });

  it("spec 013, AC-1: the general rule comes first, then one for each page, then the files of the build", async () => {
    const rules = await loadHeaderRules(SCRIPT_HASHES);

    expect(rules.map(({ source }) => source)).toEqual([
      "/:path*",
      "/",
      "/pt",
      "/roadmap",
      "/pt/roadmap",
      "/th",
      "/_next/static/:path*",
    ]);
  });

  it.each([...Object.entries(HASHES_BY_PAGE), ["/xx", [HASH]] as const])(
    "spec 013, AC-1, AC-2: the policy of %s has its own hashes and no other",
    async (address, hashes) => {
      const rules = await loadHeaderRules(SCRIPT_HASHES);

      expect(readShippedPolicy(rules, address)).toContain(
        `script-src 'self' ${hashes.join(" ")};`,
      );
    },
  );

  it.each(["/", "/pt", "/xx"])(
    "spec 013, AC-4: without the file of the build, %s allows no inline script",
    async (address) => {
      const rules = await loadHeaderRules();

      expect(readShippedPolicy(rules, address)).toContain("script-src 'self';");
    },
  );

  describe.each([
    "'unsafe-inline'",
    "https://outside.example",
    HASH.slice(1, -1),
    `${HASH}; script-src-elem *`,
    `'sha256-${"a".repeat(42)}='`,
    `'sha512-${"a".repeat(43)}='`,
  ])("with %s in a list of hashes", (entry) => {
    it("AC-23: refuses it in the list of any address", async () => {
      const scriptHashes = { ...SCRIPT_HASHES, anyAddress: [HASH, entry] };

      await expect(loadConfig(scriptHashes)).rejects.toThrow("anyAddress");
    });

    it("AC-23: refuses it in the list of a page", async () => {
      const byPage = { ...HASHES_BY_PAGE, "/pt": [HASH, entry] };

      await expect(loadConfig({ ...SCRIPT_HASHES, byPage })).rejects.toThrow(
        "byPage",
      );
    });
  });

  it("spec 013, AC-4: refuses a file without one of the pages", async () => {
    const byPage = Object.fromEntries(
      Object.entries(HASHES_BY_PAGE).filter(([address]) => address !== "/pt"),
    );

    await expect(loadConfig({ ...SCRIPT_HASHES, byPage })).rejects.toThrow(
      '"/pt"',
    );
  });

  it.each(["/:path*", "/about"])(
    "spec 013, AC-4: refuses a file with %s, which is not a page of the site",
    async (address) => {
      const byPage = { ...HASHES_BY_PAGE, [address]: [HASH] };

      await expect(loadConfig({ ...SCRIPT_HASHES, byPage })).rejects.toThrow(
        address,
      );
    },
  );
});
