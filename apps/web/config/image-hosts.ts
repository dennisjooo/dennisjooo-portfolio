import type { RemotePattern } from "next/dist/shared/lib/image-config";
// Explicit .js so Node's own ESM loader can resolve it when it loads next.config.ts.
import { matchRemotePattern } from "next/dist/shared/lib/match-remote-pattern.js";

export function remotePatternFromOrigin(
  origin: string,
): RemotePattern | undefined {
  try {
    const url = new URL(origin);
    if (url.origin !== origin) return undefined;
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    if (!isPinnedHostname(url.hostname)) return undefined;
    return {
      protocol: url.protocol === "https:" ? "https" : "http",
      hostname: url.hostname,
      pathname: "/**",
    };
  } catch {
    return undefined;
  }
}

export function imageRemotePatternsFromEnv(
  source: Record<string, string | undefined> = process.env,
): RemotePattern[] {
  const origin = source.R2_PUBLIC_ORIGIN;
  if (!origin) return [];
  const pattern = remotePatternFromOrigin(origin);
  return pattern ? [pattern] : [];
}

// Unknown hosts still render unoptimized so Next does not fetch them.
export const IMAGE_REMOTE_PATTERNS: RemotePattern[] =
  imageRemotePatternsFromEnv();

function isPinnedHostname(hostname: string): boolean {
  return (
    hostname.replaceAll("*", "").replaceAll("?", "").replaceAll(".", "")
      .length > 0
  );
}

export function isAllowListedImageUrl(
  src: string,
  patterns: readonly RemotePattern[] = IMAGE_REMOTE_PATTERNS,
): boolean {
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  return patterns.some((pattern) => {
    if (!isPinnedHostname(pattern.hostname)) return false;
    return matchRemotePattern(pattern, url);
  });
}

export function isUrlOnOrigin(src: string, origin: string): boolean {
  try {
    return new URL(src).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}
