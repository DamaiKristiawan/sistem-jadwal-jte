import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSession, getSession } from "@/lib/session";
import type { SafeUser, SessionPayload, UserRole } from "@/types";

const ALLOWED_ADMIN_ROLES: readonly UserRole[] = ["ADMIN", "KAJUR"];

export function isPrivilegedRole(role: string | undefined | null): role is UserRole {
  return role === "ADMIN" || role === "KAJUR";
}

/**
 * Verifies a raw JWT token string AND confirms the user still exists in the database
 * with an ADMIN or KAJUR role. Used by both proxy.ts and Server Components.
 */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  const session = await decryptSession(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user || !isPrivilegedRole(user.role)) {
    return null;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

/**
 * Verifies the active session against the database so deleted or demoted accounts lose access immediately.
 */
export async function verifySession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user || !isPrivilegedRole(user.role)) {
    return null;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

/**
 * Fetches the currently authenticated user without exposing the password hash.
 */
export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    role: user.role as UserRole,
  };
}

/**
 * Guards Server Components under /admin/**. ADMIN and KAJUR have equal full access.
 */
export async function requireAdminPage(): Promise<SessionPayload> {
  const rawSession = await getSession();
  if (!rawSession) {
    redirect("/login");
  }

  const session = await verifySession();
  if (!session || !ALLOWED_ADMIN_ROLES.includes(session.role)) {
    redirect("/api/auth/clear-session");
  }

  return session;
}

/**
 * Guards Server Actions. Throws an Error if unauthenticated or unauthorized.
 */
export async function requireAdminAction(): Promise<SessionPayload> {
  const session = await verifySession();
  if (!session) {
    throw new Error("Sesi masuk tidak valid atau telah berakhir. Silakan masuk ulang.");
  }
  if (!ALLOWED_ADMIN_ROLES.includes(session.role)) {
    throw new Error("Akses ditolak. Hanya Administrator atau Ketua Jurusan yang diizinkan.");
  }
  return session;
}

/**
 * Guards API route handlers under /api/admin/**. Returns either the session or a ready 401/403 NextResponse.
 */
export async function requireAdminApi(): Promise<
  { session: SessionPayload; errorResponse: null } | { session: null; errorResponse: NextResponse }
> {
  const session = await verifySession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { ok: false, message: "Akses tidak sah. Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  if (!ALLOWED_ADMIN_ROLES.includes(session.role)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { ok: false, message: "Akses ditolak. Hak akses tidak mencukupi." },
        { status: 403 }
      ),
    };
  }

  return { session, errorResponse: null };
}
