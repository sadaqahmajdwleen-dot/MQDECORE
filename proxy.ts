import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-routes";

/**
 * Fast first check: visitors without a session cookie go straight to the login
 * page and come back afterwards. The real check is `requireUser` in
 * lib/server/session.ts, which every private page and action runs.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname + search);
  if (pathname === "/checkout") login.searchParams.set("reason", "checkout");
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/account/:path*", "/checkout/:path*"] };
