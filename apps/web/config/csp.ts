const CLERK = "https://*.clerk.accounts.dev https://*.clerk.com";

type CspOptions = {
  nonce: string;
  inlineScriptHashes: string[];
  isDev: boolean;
};

// Strict policy for dynamically rendered routes. Static public pages keep
// the policy in next.config.mjs.
export function buildNonceCsp({
  nonce,
  inlineScriptHashes,
  isDev,
}: CspOptions): string {
  const scripts = [
    "'self'",
    `'nonce-${nonce}'`,
    ...inlineScriptHashes.map((hash) => `'sha256-${hash}'`),
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  return [
    "default-src 'self'",
    `script-src ${scripts}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https:",
    "font-src 'self' data:",
    `connect-src 'self' https://*.r2.cloudflarestorage.com ${CLERK} https://*.protect.clerk.com:* https://clerk-telemetry.com https://cdn.jsdelivr.net https://raw.githubusercontent.com https://vitals.vercel-insights.com`,
    `frame-src 'self' ${CLERK} https://challenges.cloudflare.com`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
