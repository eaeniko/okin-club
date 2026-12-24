import { describe, expect, it } from "vitest";
import {
  findPolicyProblems,
  findUncheckedRules,
  MAX_POLICY_LENGTH,
  readShippedPolicy,
} from "../../scripts/shipped-policy.mjs";

const FIRST = "'sha256-first='";
const SECOND = "'sha256-second='";
const PAGE_HASHES = [FIRST, SECOND];
const GENERAL_POLICY = "every address";
const PORTUGUESE_POLICY = "home in Portuguese";

function policyWith(...scriptSources: string[]) {
  return `default-src 'none'; script-src ${scriptSources.join(" ")}; style-src 'self'`;
}

function headerRule(source: string, value: string) {
  return { source, headers: [{ key: "content-security-policy", value }] };
}

describe("readShippedPolicy", () => {
  const everyAddress = headerRule("/:path*", GENERAL_POLICY);

  it("AC-24: gives the policy of the last rule that matches, as Next.js does", () => {
    const rules = [everyAddress, headerRule("/files/:path*", "files")];

    expect(readShippedPolicy(rules, "/pt")).toBe(GENERAL_POLICY);
    expect(readShippedPolicy(rules, "/files/a.js")).toBe("files");
    expect(readShippedPolicy(rules, "/FILES/a.js")).toBe("files");
  });

  it("spec 013, AC-1, AC-2: gives an exact address its own policy, whatever the letter case", () => {
    const rules = [
      everyAddress,
      headerRule("/", "home"),
      headerRule("/pt", PORTUGUESE_POLICY),
    ];

    expect(readShippedPolicy(rules, "/")).toBe("home");
    expect(readShippedPolicy(rules, "/pt")).toBe(PORTUGUESE_POLICY);
    expect(readShippedPolicy(rules, "/PT")).toBe(PORTUGUESE_POLICY);
    expect(readShippedPolicy(rules, "/pt/xx")).toBe(GENERAL_POLICY);
    expect(readShippedPolicy(rules, "/ptx")).toBe(GENERAL_POLICY);
  });

  it("AC-24: gives nothing when no rule sends a policy", () => {
    const otherHeader = {
      source: "/:path*",
      headers: [{ key: "X-Content-Type-Options", value: "nosniff" }],
    };

    expect(readShippedPolicy([], "/")).toBeUndefined();
    expect(readShippedPolicy([otherHeader], "/")).toBeUndefined();
  });
});

describe("readShippedPolicy with an address rule it does not know", () => {
  it.each([
    "/(en)/:path*",
    "/about(.*)",
    "/files/*",
    "/files/:name",
    "/:path*/x",
  ])("AC-24: stops on %s instead of guessing", (source) => {
    expect(() => readShippedPolicy([headerRule(source, "any")], "/")).toThrow(
      source,
    );
  });

  it("AC-24: does not take a name that only starts the same way", () => {
    const files = headerRule("/files/:path*", "files");

    expect(readShippedPolicy([files], "/filesystem")).toBeUndefined();
  });
});

describe("findUncheckedRules", () => {
  const checkedSources = ["/:path*", "/pt"];
  const checkedRules = checkedSources.map((source) =>
    headerRule(source, "any"),
  );
  const condition = [{ type: "header", key: "x-any" }];

  it("spec 013, AC-4: finds nothing when every rule is checked", () => {
    expect(findUncheckedRules(checkedRules, checkedSources)).toEqual([]);
  });

  it.each([
    ["an address", headerRule("/about", "any")],
    ["a folder", headerRule("/drawings/:path*", "any")],
    ["a rule with has", { ...headerRule("/pt", "any"), has: condition }],
    [
      "a rule with missing",
      { ...headerRule("/pt", "any"), missing: condition },
    ],
  ])("spec 013, AC-4: names %s that no check covers", (_, rule) => {
    expect(findUncheckedRules([...checkedRules, rule], checkedSources)).toEqual(
      [rule.source],
    );
  });
});

describe("findPolicyProblems", () => {
  it("AC-24: finds nothing wrong with the site itself and the hashes of the pages", () => {
    expect(
      findPolicyProblems(policyWith("'self'", SECOND, FIRST), PAGE_HASHES),
    ).toEqual([]);
  });

  it.each([
    ["no policy", undefined, "no Content-Security-Policy"],
    ["no script-src", "default-src 'none'", "no script-src"],
    ["a missing hash", policyWith("'self'", FIRST), `missing: ${SECOND}`],
    [
      "an extra hash",
      policyWith("'self'", FIRST, SECOND, "'sha256-third='"),
      "not expected: 'sha256-third='",
    ],
    [
      "'unsafe-inline'",
      policyWith("'self'", "'unsafe-inline'", FIRST, SECOND),
      "not expected: 'unsafe-inline'",
    ],
    [
      "another origin",
      policyWith("'self'", "https://outside.example", FIRST, SECOND),
      "not expected: https://outside.example",
    ],
    ["no 'self'", policyWith(FIRST, SECOND), "missing: 'self'"],
    [
      "a second directive that would rule the scripts",
      `${policyWith("'self'", FIRST, SECOND)}; script-src-elem 'unsafe-inline'`,
      "not expected: script-src-elem",
    ],
  ])("AC-23, AC-24: names %s", (_, policy, problem) => {
    expect(findPolicyProblems(policy, PAGE_HASHES)).toEqual([problem]);
  });

  it("AC-24: notices a policy that grew past the ceiling", () => {
    const manyHashes = Array.from(
      { length: 200 },
      (_, index) => `'sha256-${String(index).padStart(43, "0")}='`,
    );
    const policy = policyWith("'self'", ...manyHashes);

    expect(findPolicyProblems(policy, manyHashes)).toEqual([
      `too long: ${String(policy.length)} characters, and the ceiling is ${String(MAX_POLICY_LENGTH)}`,
    ]);
  });
});
