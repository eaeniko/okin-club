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
