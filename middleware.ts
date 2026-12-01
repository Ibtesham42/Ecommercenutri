import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import {
  REF_AT_COOKIE,
  REF_COOKIE,
  REF_COOKIE_OPTIONS,
  normalizeRefCode,
} from "@/lib/affiliate/ref-cookie";
import { UTM_COOKIE, UTM_MAX_AGE_SECONDS, serializeUtm, utmFromSearchParams } from "@/lib/utm";

const { auth } = NextAuth(authConfig);

const securityHeaders: Record<string, string> = {
  "X-DNS-Prefetch-Control": "on",
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  // HSTS (browsers ignore it over plain HTTP, so it's safe in dev).
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  // Anti-clickjacking, complements X-Frame-Options without affecting scripts/styles.
  "Content-Security-Policy": "frame-ancestors 'self'",
  "X-Permitted-Cross-Domain-Policies": "none",
};

function withSecurityHeaders(res: NextResponse): NextResponse {
  for (const [key, value] of Object.entries(securityHeaders)) {
    res.headers.set(key, value);
  }
  return res;
}

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;
  const isLoggedIn = Boolean(req.auth);
  const role = req.auth?.user?.role;

  // Affiliate referral capture: persist `?ref=<code>` into the nut_ref cookie (edge,
  // cookie-only — the click row is logged by the client beacon / the /ref route).
  // The admin's attribution window is enforced at checkout against `nut_ref_at`.
  const ref = normalizeRefCode(nextUrl.searchParams.get("ref"));
  // Campaign attribution: the standard utm_* params of a tagged link (no ad
  // click ids, no PII), last touch wins, 30 days. Never set inside /admin.
  const utm = path.startsWith("/admin") ? null : utmFromSearchParams(nextUrl.searchParams);
  const finalize = (res: NextResponse): NextResponse => {
    if (ref) {
      res.cookies.set(REF_COOKIE, ref, REF_COOKIE_OPTIONS);
      res.cookies.set(REF_AT_COOKIE, String(Date.now()), REF_COOKIE_OPTIONS);
    }
    if (utm) {
      res.cookies.set(UTM_COOKIE, serializeUtm(utm), {
        path: "/",
        maxAge: UTM_MAX_AGE_SECONDS,
        sameSite: "lax",
        secure: nextUrl.protocol === "https:",
      });
    }
    return withSecurityHeaders(res);
  };

  // Admin area — must be a logged-in admin (sub-admin or main admin).
  // Per-section permissions are enforced server-side (layout + pages + actions).
  if (path.startsWith("/admin")) {
    if (!isLoggedIn) {
      const url = new URL("/login", nextUrl);
      url.searchParams.set("callbackUrl", path);
      return finalize(NextResponse.redirect(url));
    }
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return finalize(NextResponse.redirect(new URL("/", nextUrl)));
    }
  }

  // Account area — must be logged in.
  if (path.startsWith("/account")) {
    if (!isLoggedIn) {
      const url = new URL("/login", nextUrl);
      url.searchParams.set("callbackUrl", path);
      return finalize(NextResponse.redirect(url));
    }
  }

  return finalize(NextResponse.next());
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|txt|xml|webmanifest)$).*)",
  ],
};
