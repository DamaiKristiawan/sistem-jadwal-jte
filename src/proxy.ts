import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/dal";
import { SESSION_COOKIE_NAME } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  const isAuthorized = Boolean(session);

  if (pathname.startsWith("/api/admin")) {
    if (!isAuthorized) {
      const res = NextResponse.json(
        {
          ok: false,
          message: "Unauthorized. Silakan login sebagai ADMIN atau KAJUR.",
        },
        { status: 401 }
      );
      if (token) {
        res.cookies.delete(SESSION_COOKIE_NAME);
      }
      return res;
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!isAuthorized) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      const res = NextResponse.redirect(loginUrl);
      if (token) {
        res.cookies.delete(SESSION_COOKIE_NAME);
      }
      return res;
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (isAuthorized) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (token) {
      const res = NextResponse.next();
      res.cookies.delete(SESSION_COOKIE_NAME);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/login"],
};
