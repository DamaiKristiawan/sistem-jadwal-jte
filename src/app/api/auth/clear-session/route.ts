import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/session";

export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get("redirect");
  const safePath = target && target.startsWith("/") && !target.startsWith("//")
    ? target
    : "/login";

  const response = NextResponse.redirect(new URL(safePath, request.url));
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
