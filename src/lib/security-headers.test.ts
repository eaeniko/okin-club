import { describe, expect, it } from "vitest";
import { securityHeaders } from "./security-headers";

const SCRIPT_HASHES = ["'sha256-first='", "'sha256-second='"];

function readPolicy(isDevelopment: boolean, scriptHashes = SCRIPT_HASHES) {
  const policy = securityHeaders({ isDevelopment, scriptHashes }).find(
    ({ key }) => key === "Content-Security-Policy",
  );
  return policy?.value ?? "";
}

describe("securityHeaders", () => {
  it("AC-25: production sends the five headers of the spec", () => {
    expect(
      securityHeaders({ isDevelopment: false, scriptHashes: SCRIPT_HASHES }),
    ).toEqual([
      {
        key: "Content-Security-Policy",
        value:
          "default-src 'none'; script-src 'self' 'sha256-first=' 'sha256-second='; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
    ]);
  });

  it("AC-23: the production policy allows no inline, no eval and no outside address", () => {
    const policy = readPolicy(false);

    expect(policy).not.toBe("");
    expect(policy).not.toContain("'unsafe-");
    expect(policy).not.toContain("http");
  });

  it("AC-24: with no hashes, no inline script is allowed", () => {
    expect(readPolicy(false, [])).toContain("script-src 'self';");
  });

  it("development adds only the inline code and the eval next dev needs", () => {
    const developmentPolicy = readPolicy(true);

    // A browser ignores 'unsafe-inline' when the list has a hash.
    expect(developmentPolicy).not.toContain("sha256");
    expect(developmentPolicy).toContain(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval';",
    );
    expect(developmentPolicy).toContain("style-src 'self' 'unsafe-inline';");
    expect(
      developmentPolicy
        .replace(" 'unsafe-inline' 'unsafe-eval'", "")
        .replace("style-src 'self' 'unsafe-inline'", "style-src 'self'"),
    ).toBe(readPolicy(false, []));
  });
});
