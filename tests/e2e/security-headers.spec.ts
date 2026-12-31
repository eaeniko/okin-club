import { type APIRequestContext, expect, test } from "@playwright/test";
import { PAGE_ADDRESSES } from "../../scripts/built-pages.mjs";
import { inlineScriptHashes } from "../../scripts/inline-script-hashes.mjs";

const EXPECTED_HEADERS = {
  "content-security-policy": expect.stringMatching(
    /^default-src 'none'; script-src 'self'(?: 'sha256-[\w+/]{43}=')+; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'$/,
  ),
  "cross-origin-opener-policy": "same-origin",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

const NOT_FOUND = "/xx";

// Next.js ignores letter case when it picks the headers of an address: /PT is a 404 with those of /pt.
const ADDRESSES = [
  { address: "/", status: 200 },
  { address: "/pt", status: 200 },
  { address: "/roadmap", status: 200 },
  { address: "/pt/roadmap", status: 200 },
  { address: "/th", status: 200 },
  { address: "/xx", status: 404 },
  { address: "/ads.txt", status: 200 },
  { address: "/robots.txt", status: 200 },
  { address: "/PT", status: 404 },
  { address: "/ROADMAP", status: 200 },
];

type SentHeader = { name: string; value: string };

function readPolicies(headers: SentHeader[]) {
  return headers
    .filter(({ name }) => name.toLowerCase() === "content-security-policy")
    .map(({ value }) => value);
}

// The scripts written in the HTML of the answer, and the ones its policy allows.
async function readScripts(request: APIRequestContext, address: string) {
  const response = await request.get(address);
  const [policy = ""] = readPolicies(response.headersArray());
  return {
    policy,
    written: inlineScriptHashes([
      { name: address, html: await response.text() },
    ]),
    allowed: Array.from(policy.matchAll(/'sha256-[^']+'/g), ([hash]) => hash),
  };
}

for (const { address, status } of ADDRESSES) {
  test(`AC-25: ${address} carries the security headers`, async ({
    request,
  }) => {
    const response = await request.get(address);

    expect(response.status()).toBe(status);
    expect(response.headers()).toMatchObject(EXPECTED_HEADERS);
    expect(readPolicies(response.headersArray())).toHaveLength(1);
  });
}

for (const address of PAGE_ADDRESSES) {
  test(`spec 013, AC-1: ${address} allows its own scripts and none that only another page has`, async ({
    request,
  }) => {
    const { written, allowed } = await readScripts(request, address);
    const notFound = await readScripts(request, NOT_FOUND);
    const others = await Promise.all(
      PAGE_ADDRESSES.filter((other) => other !== address).map((other) =>
        readScripts(request, other),
      ),
    );
    const onlyInOthers = others
      .flatMap((other) => other.written)
      .filter((hash) => ![...written, ...notFound.written].includes(hash));

    expect(written).not.toEqual([]);
    expect(allowed).toEqual(
      expect.arrayContaining([...written, ...notFound.written]),
    );
    expect(onlyInOthers).not.toEqual([]);
    expect(onlyInOthers.filter((hash) => allowed.includes(hash))).toEqual([]);
  });
}

test("spec 013, AC-2: any other address allows the scripts of the 404 and none that only a page has", async ({
  request,
}) => {
  const { policy, written, allowed } = await readScripts(request, NOT_FOUND);
  const pages = await Promise.all(
    PAGE_ADDRESSES.map((address) => readScripts(request, address)),
  );
  const onlyInPages = pages
    .flatMap((page) => page.written)
    .filter((hash) => !written.includes(hash));

  expect(written).not.toEqual([]);
  expect(allowed).toEqual(expect.arrayContaining(written));
  expect(onlyInPages).not.toEqual([]);
  expect(onlyInPages.filter((hash) => allowed.includes(hash))).toEqual([]);
  for (const address of ["/pt/xx", "/robots.txt"]) {
    const response = await request.get(address);
    expect(readPolicies(response.headersArray())).toEqual([policy]);
  }
});

test("AC-23: a file of the build gets one policy, without the list of hashes", async ({
  page,
}) => {
  const waitingScript = page.waitForResponse(/\/_next\/static\/.+\.js$/);
  await page.goto("/");

  const headers = await (await waitingScript).headersArray();

  expect(readPolicies(headers)).toEqual([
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

for (const address of [
  ...PAGE_ADDRESSES,
  NOT_FOUND,
  "/PT",
  "/PT/Roadmap",
  "/ROADMAP",
]) {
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
