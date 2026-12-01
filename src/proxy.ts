import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_TTL_DAYS } from "@/lib/constants";

/**
 * Optimistic checks only (no database access here):
 * - redirect visitors without a session cookie away from protected areas;
 * - refresh the session cookie's expiry on GET navigations (sliding expiry);
 * - expose the pathname to Server Components for `?next=` redirects.
 *
 * Real authorisation happens in the Data Access Layer (src/lib/auth/dal.ts)
 * and inside every Server Action.
 */
const PROTECTED_PREFIXES = ["/dashboard", "/account", "/admin", "/welcome"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  const isProtected =
    PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ||
    /^\/courses\/[^/]+\/learn(\/|$)/.test(pathname);

  // Lesson previews are public, so /learn routes do their own check.
  if (isProtected && !token && !pathname.includes("/learn")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname + search);
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  if (token && request.method === "GET") {
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)"],
};
