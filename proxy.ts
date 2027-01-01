import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LIFE_COOKIE, LIFE_LOGIN_PATH } from "@/lib/life/constants";
import { applyPrivateHeaders } from "@/lib/life/headers";
import { verifySessionToken } from "@/lib/life/session-token";

function isLoginPath(pathname: string) {
  return pathname === LIFE_LOGIN_PATH || pathname === "/api/life/login";
}

function isLifePath(pathname: string) {
  return (
    pathname === "/life" ||
    pathname.startsWith("/life/") ||
    pathname === "/api/life" ||
    pathname.startsWith("/api/life/")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!isLifePath(pathname)) {
    return NextResponse.next();
  }

  const session = verifySessionToken(request.cookies.get(LIFE_COOKIE)?.value);

  if (isLoginPath(pathname)) {
    if (session && pathname === LIFE_LOGIN_PATH) {
      const redirect = NextResponse.redirect(new URL("/life", request.url));
      applyPrivateHeaders(redirect.headers);
      return redirect;
    }
    const response = NextResponse.next();
    applyPrivateHeaders(response.headers);
    return response;
  }

  if (!session) {
    if (pathname.startsWith("/api/life")) {
      const denied = NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
      applyPrivateHeaders(denied.headers);
      return denied;
    }
    const login = new URL(LIFE_LOGIN_PATH, request.url);
    login.searchParams.set("next", pathname);
    const redirect = NextResponse.redirect(login);
    applyPrivateHeaders(redirect.headers);
    return redirect;
  }

  const response = NextResponse.next();
  applyPrivateHeaders(response.headers);
  return response;
}

export const config = {
  matcher: ["/life", "/life/:path*", "/api/life", "/api/life/:path*"],
};
