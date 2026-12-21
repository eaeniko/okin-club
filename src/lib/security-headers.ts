type ResponseHeader = { key: string; value: string };

function contentSecurityPolicy(isDevelopment: boolean): string {
  // `next dev` needs eval for React's error stacks and inline styles for its error overlay.
  const developmentScripts = isDevelopment ? " 'unsafe-eval'" : "";
  const developmentStyles = isDevelopment ? " 'unsafe-inline'" : "";

  return [
    "default-src 'none'",
    // Next.js puts inline scripts in every static page (P-033).
    `script-src 'self' 'unsafe-inline'${developmentScripts}`,
    `style-src 'self'${developmentStyles}`,
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function securityHeaders(isDevelopment: boolean): ResponseHeader[] {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(isDevelopment),
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
  ];
}
