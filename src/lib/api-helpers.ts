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
