import { expect, test } from "@playwright/test";

const EXPECTED_HEADERS = {
  "content-security-policy":
    "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

const ADDRESSES = [
  { address: "/", status: 200 },
  { address: "/pt", status: 200 },
  { address: "/xx", status: 404 },
  { address: "/ads.txt", status: 200 },
];

for (const { address, status } of ADDRESSES) {
  test(`AC-14: ${address} carries the security headers`, async ({
    request,
  }) => {
    const response = await request.get(address);

    expect(response.status()).toBe(status);
    expect(response.headers()).toMatchObject(EXPECTED_HEADERS);
  });
}

test("AC-15: the browser blocks an image from another origin", async ({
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
