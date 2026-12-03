import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { invalidateJadwalCache } from "@/lib/cache";
import { requireAdminApi } from "@/lib/dal";
import { validateJadwalInput } from "@/lib/validations/jadwal";
import {
  deleteJadwal,
  toggleLockJadwal,
  updateJadwal,
} from "@/services/jadwal-mutation-service";
import { getScheduleById } from "@/services/schedule-query-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const data = await getScheduleById(id);
    if (!data) {
      return NextResponse.json(
        { ok: false, message: "Jadwal tidak ditemukan" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const body = await safeParseJsonBody(request);
  if (!body) {
    return NextResponse.json(
      { ok: false, message: "Body JSON tidak valid" },
      { status: 400 }
    );
  }

  const parsed = validateJadwalInput(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.message, errors: parsed.errors },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const data = await updateJadwal(id, parsed.data);
    invalidateJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Jadwal berhasil diperbarui",
      data,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const body = await safeParseJsonBody(request);
  const { id } = await context.params;

  try {
    if (body && body.action === "toggle-lock") {
      const isLocked =
        typeof body.isLocked === "boolean" ? body.isLocked : undefined;
      const data = await toggleLockJadwal(id, isLocked);
      invalidateJadwalCache();
      return NextResponse.json({
        ok: true,
        message: data.isLocked
          ? "Jadwal berhasil dikunci"
          : "Kunci jadwal dibuka",
        data,
      });
    }

    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const parsed = validateJadwalInput(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.message, errors: parsed.errors },
        { status: 400 }
      );
    }

    const data = await updateJadwal(id, parsed.data);
    invalidateJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Jadwal berhasil diperbarui",
      data,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    await deleteJadwal(id);
    invalidateJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Jadwal berhasil dihapus",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
