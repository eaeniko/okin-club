import { expect, test } from "@playwright/test";

const EXPECTED_HEADERS = {
  "content-security-policy": expect.stringMatching(
    /^default-src 'none'; script-src 'self'(?: 'sha256-[\w+/]{43}=')+; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'$/,
  ),
  "cross-origin-opener-policy": "same-origin",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

const ADDRESSES = [
  { address: "/", status: 200 },
  { address: "/pt", status: 200 },
  { address: "/roadmap", status: 200 },
  { address: "/pt/roadmap", status: 200 },
  { address: "/xx", status: 404 },
  { address: "/ads.txt", status: 200 },
];

for (const { address, status } of ADDRESSES) {
  test(`AC-25: ${address} carries the security headers`, async ({
    request,
  }) => {
    const response = await request.get(address);

    expect(response.status()).toBe(status);
    expect(response.headers()).toMatchObject(EXPECTED_HEADERS);
  });
}

test("AC-23: a file of the build gets one policy, without the list of hashes", async ({
  page,
}) => {
  const waitingScript = page.waitForResponse(/\/_next\/static\/.+\.js$/);
  await page.goto("/");

  const headers = await (await waitingScript).headersArray();

  const policies = headers.filter(
    ({ name }) => name.toLowerCase() === "content-security-policy",
  );
  expect(policies.map(({ value }) => value)).toEqual([
    expect.stringContaining("script-src 'self';"),
  ]);
});

test("AC-25: the browser blocks an image from another origin", async ({
  page,
}) => {
  await page.goto("/");
  const failedRequest = page.waitForEvent("requestfailed");

  const blockedDirective = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener("securitypolicyviolation", (event) => {
          resolve(event.effectiveDirective);
        });
        const image = new Image();
        image.src = "https://outside.example/pixel.png";
      }),
  );

  expect(blockedDirective).toBe("img-src");
  // Playwright lists the attempt too: "csp" says the policy stopped it before it left the browser.
  expect((await failedRequest).failure()?.errorText).toBe("csp");
});

// /PT is a 404, but Next.js ignores letter case when it picks the headers of an address.
for (const address of ["/", "/pt", "/xx", "/PT"]) {
  test(`AC-23: ${address} runs its own scripts and refuses an added one`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (violation) => {
        console.error(`policy violation: ${violation.effectiveDirective}`);
      });
    });
    const violations: string[] = [];
    page.on("console", (message) => {
      if (message.text().startsWith("policy violation"))
        violations.push(message.text());
    });

    await page.goto(address, { waitUntil: "networkidle" });
    expect(violations).toEqual([]);

    const hasRun = await page.evaluate(() => {
      const script = document.createElement("script");
      script.textContent = "document.title = 'injected'";
      document.head.append(script);
      return document.title === "injected";
    });
    expect(hasRun).toBe(false);
    await expect
      .poll(() => violations)
      .toEqual(["policy violation: script-src-elem"]);
  });
}
