import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ConflictError } from "@/services/jadwal-mutation-service";
import { ServiceError } from "@/services/master-data-service";
import type { ActionResult } from "@/types";

/**
 * Converts FormData or plain object input into a uniform key-value record.
 * Handles multi-value fields such as `kelas` checkboxes automatically.
 */
export function normalizePayload(
  input: FormData | Record<string, unknown>
): Record<string, unknown> {
  if (!(input instanceof FormData)) {
    return input;
  }

  const record: Record<string, unknown> = {};
  for (const key of input.keys()) {
    const all = input.getAll(key);
    if (key === "kelas" || all.length > 1) {
      record[key] = all;
    } else {
      record[key] = all[0];
    }
  }
  return record;
}

function isPrismaError(err: unknown): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError ||
    err instanceof Prisma.PrismaClientUnknownRequestError ||
    err instanceof Prisma.PrismaClientInitializationError ||
    err instanceof Prisma.PrismaClientValidationError ||
    err instanceof Prisma.PrismaClientRustPanicError
  );
}

/**
 * Pesan galat database yang aman ditampilkan ke pengguna.
 * Detail teknis hanya dicatat di log server.
 */
function describeDatabaseError(err: unknown): {
  status: number;
  message: string;
} {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        return { status: 409, message: "Data dengan nilai yang sama sudah ada." };
      case "P2003":
        return {
          status: 409,
          message:
            "Data masih terhubung dengan data lain atau referensinya tidak valid.",
        };
      case "P2025":
        return { status: 404, message: "Data tidak ditemukan." };
    }
  }
  return {
    status: 500,
    message: "Terjadi kesalahan pada database. Silakan coba lagi.",
  };
}

/**
 * Maps thrown domain/service errors into clean HTTP NextResponse objects.
 */
export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ConflictError) {
    return NextResponse.json(
      {
        ok: false,
        message: err.message,
        conflicts: err.conflicts,
      },
      { status: err.status }
    );
  }

  if (err instanceof ServiceError) {
    return NextResponse.json(
      {
        ok: false,
        message: err.message,
      },
      { status: err.status }
    );
  }

  console.error("[API ERROR]", err);

  if (isPrismaError(err)) {
    const { status, message } = describeDatabaseError(err);
    return NextResponse.json({ ok: false, message }, { status });
  }

  const message =
    err instanceof Error ? err.message : "Terjadi kesalahan internal server";
  return NextResponse.json({ ok: false, message }, { status: 500 });
}

/**
 * Maps thrown domain/service errors into ActionResult for Server Actions.
 */
export function handleActionError<T = unknown>(err: unknown): ActionResult<T> {
  if (err instanceof ConflictError) {
    return {
      ok: false,
      message: err.message,
      conflicts: err.conflicts,
    };
  }

  if (err instanceof ServiceError) {
    return {
      ok: false,
      message: err.message,
    };
  }

  console.error("[ACTION ERROR]", err);

  if (isPrismaError(err)) {
    return { ok: false, message: describeDatabaseError(err).message };
  }

  return {
    ok: false,
    message:
      err instanceof Error ? err.message : "Terjadi kesalahan saat memproses data",
  };
}

export async function safeParseJsonBody(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const data = await request.json();
    return data && typeof data === "object"
      ? (data as Record<string, unknown>)
      : {};
  } catch {
    return null;
  }
}