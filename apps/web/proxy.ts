import { createHash } from "node:crypto";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
import {
  SSR_SCROLL_LOCK_SCRIPT,
  SSR_THEME_SCRIPT,
} from "@/app/ssrLoaderAssets";
import { buildNonceCsp } from "@/config/csp";

const isPublicRoute = createRouteMatcher(["/admin/login(.*)"]);
const isProtected = createRouteMatcher(["/admin(.*)"]);
const isShots = createRouteMatcher(["/shots(.*)"]);

// The root layout's inline scripts are constants, so they are allowed by hash.
// A nonce there would force every page to render dynamically.
const inlineScriptHashes = [SSR_THEME_SCRIPT, SSR_SCROLL_LOCK_SCRIPT].map(
  (script) => createHash("sha256").update(script).digest("base64"),
);

function withNonceCsp(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildNonceCsp({
    nonce,
    inlineScriptHashes,
    isDev: process.env.NODE_ENV === "development",
  });

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

const withClerk = clerkMiddleware(async (auth, req) => {
  if (isProtected(req) && !isPublicRoute(req)) {
    await auth.protect({
      unauthenticatedUrl: new URL("/admin/login", req.url).toString(),
    });
  }
  if (isProtected(req)) return withNonceCsp(req);
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  // Public shot pages need the policy but no Clerk session.
  if (isShots(req)) return withNonceCsp(req);
  return withClerk(req, event);
}

export const config = {
  matcher: [
    "/admin(.*)",
    "/shots(.*)",
    "/api(.*)",
    {
      source: "/blogs/:path*",
      has: [{ type: "query", key: "preview", value: "true" }],
    },
  ],
};
