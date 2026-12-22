type ResponseHeader = { key: string; value: string };

type PolicyOptions = { isDevelopment: boolean; scriptHashes: string[] };

function contentSecurityPolicy({
  isDevelopment,
  scriptHashes,
}: PolicyOptions): string {
  // `next dev` writes different inline scripts on each visit and needs eval for React's error stacks
  // and inline styles for its error overlay.
  const allowedScripts = isDevelopment
    ? ["'unsafe-inline'", "'unsafe-eval'"]
    : scriptHashes;
  const developmentStyles = isDevelopment ? " 'unsafe-inline'" : "";

  return [
    "default-src 'none'",
    // Next.js puts inline scripts in every static page: scripts/build-site.mjs lists their hashes.
    ["script-src 'self'", ...allowedScripts].join(" "),
    `style-src 'self'${developmentStyles}`,
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function securityHeaders(options: PolicyOptions): ResponseHeader[] {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(options),
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];
}
