import { describe, expect, it } from "vitest";
import { securityHeaders } from "./security-headers";

function readPolicy(isDevelopment: boolean): string {
  const policy = securityHeaders(isDevelopment).find(
    ({ key }) => key === "Content-Security-Policy",
  );
  return policy?.value ?? "";
}

describe("securityHeaders", () => {
  it("AC-14: production sends the four headers of the spec", () => {
    expect(securityHeaders(false)).toEqual([
      {
        key: "Content-Security-Policy",
        value:
          "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
    ]);
  });

  it("AC-14: the production policy allows no eval and no outside address", () => {
    const policy = readPolicy(false);

    expect(policy).not.toBe("");
    expect(policy).not.toContain("'unsafe-eval'");
    expect(policy).not.toContain("http");
  });

  it("development adds only the eval and the inline styles next dev needs", () => {
    const developmentPolicy = readPolicy(true);

    expect(developmentPolicy).toContain(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval';",
    );
    expect(developmentPolicy).toContain("style-src 'self' 'unsafe-inline';");
    expect(
      developmentPolicy
        .replace(" 'unsafe-eval'", "")
        .replace("style-src 'self' 'unsafe-inline'", "style-src 'self'"),
    ).toBe(readPolicy(false));
  });
});
