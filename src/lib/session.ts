import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { SessionPayload, UserRole } from "@/types";

export const SESSION_COOKIE_NAME = "jte_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari
const MIN_SECRET_LENGTH = 32;

// Hanya dipakai saat pengembangan lokal (NODE_ENV bukan "production").
const DEV_ONLY_SECRET = "dev-only-secret-jangan-dipakai-di-produksi-0000";

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;

  if (secret && secret.length >= MIN_SECRET_LENGTH) {
    return new TextEncoder().encode(secret);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `AUTH_SECRET belum diatur atau kurang dari ${MIN_SECRET_LENGTH} karakter.`
    );
  }

  return new TextEncoder().encode(DEV_ONLY_SECRET);
}

/**
 * Signs a JWT session token using HS256.
 */
export async function encryptSession(
  payload: Omit<SessionPayload, "iat" | "exp">
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecret());
}

/**
 * Verifies and decodes a JWT session token. Returns null when invalid or expired.
 * Kesalahan konfigurasi (AUTH_SECRET) sengaja dilempar, bukan disembunyikan.
 */
export async function decryptSession(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;

  const key = getJwtSecret();

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });

    const userId = typeof payload.userId === "string" ? payload.userId : null;
    const name = typeof payload.name === "string" ? payload.name : null;
    const email = typeof payload.email === "string" ? payload.email : null;
    const role =
      payload.role === "ADMIN" || payload.role === "KAJUR"
        ? (payload.role as UserRole)
        : null;

    if (!userId || !name || !email || !role) {
      return null;
    }

    return {
      userId,
      name,
      email,
      role,
      iat: typeof payload.iat === "number" ? payload.iat : undefined,
      exp: typeof payload.exp === "number" ? payload.exp : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Issues an HTTP-only session cookie for the authenticated user.
 */
export async function createSession(
  payload: Omit<SessionPayload, "iat" | "exp">
): Promise<void> {
  const token = await encryptSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

/**
 * Reads and verifies the current session from the request cookies.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return decryptSession(token);
}

/**
 * Clears the session cookie.
 */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}