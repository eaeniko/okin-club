import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readShippedPolicy } from "../../scripts/shipped-policy.mjs";

const HASH = `'sha256-${"a".repeat(42)}+='`;
const { readFileSync } = vi.hoisted(() => ({ readFileSync: vi.fn() }));
vi.mock("node:fs", () => ({ existsSync: () => true, readFileSync }));

// next.config.ts reads the file of the build when it is imported.
async function loadConfig(scriptHashes: string[]) {
  readFileSync.mockReturnValue(
    JSON.stringify({ buildId: "build", scriptHashes }),
  );
  const { default: nextConfig } = await import("../../next.config");
  return nextConfig(PHASE_PRODUCTION_BUILD);
}

afterEach(() => {
  vi.resetModules();
});

describe("next.config.ts", () => {
  it("AC-23: the pages get the hashes, and the files of the build a policy without them", async () => {
    const config = await loadConfig([HASH]);

    const rules = (await config.headers?.()) ?? [];

    expect(rules.map(({ source }) => source)).toEqual([
      "/:path*",
      "/_next/static/:path*",
    ]);
    const [pagePolicy, filePolicy] = rules.map(({ headers }) =>
      readShippedPolicy([{ source: "/:path*", headers }], "/"),
    );
    expect(pagePolicy).toContain(`script-src 'self' ${HASH};`);
    expect(filePolicy).toBe(pagePolicy?.replace(` ${HASH}`, ""));
  });

  it.each([
    "'unsafe-inline'",
    "https://outside.example",
    HASH.slice(1, -1),
    `${HASH}; script-src-elem *`,
    `'sha256-${"a".repeat(42)}='`,
    `'sha512-${"a".repeat(43)}='`,
  ])("AC-23: refuses %s in the list of hashes", async (entry) => {
    await expect(loadConfig([HASH, entry])).rejects.toThrow("scriptHashes");
  });
});
