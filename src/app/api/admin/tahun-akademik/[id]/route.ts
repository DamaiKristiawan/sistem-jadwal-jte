import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminApi } from "@/lib/dal";
import { validateTahunAkademikInput } from "@/lib/validations/tahun-akademik";
import {
  activateTahunAkademik,
  deleteTahunAkademik,
  getTahunAkademikById,
  updateTahunAkademik,
} from "@/services/master-data-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const data = await getTahunAkademikById(id);
    if (!data) {
      return NextResponse.json(
        { ok: false, message: "Tahun akademik tidak ditemukan" },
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

  const parsed = validateTahunAkademikInput(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.message, errors: parsed.errors },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const data = await updateTahunAkademik(id, parsed.data);
    invalidateMasterAndJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Tahun akademik berhasil diperbarui",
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
    if (!body || body.action === "activate" || (body.isActive === true && !body.nama)) {
      const data = await activateTahunAkademik(id);
      invalidateMasterAndJadwalCache();
      return NextResponse.json({
        ok: true,
        message: "Semester berhasil diaktifkan",
        data,
      });
    }

    const parsed = validateTahunAkademikInput(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.message, errors: parsed.errors },
        { status: 400 }
      );
    }

    const data = await updateTahunAkademik(id, parsed.data);
    invalidateMasterAndJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Tahun akademik berhasil diperbarui",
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
    await deleteTahunAkademik(id);
    invalidateMasterAndJadwalCache();
    return NextResponse.json({
      ok: true,
      message: "Tahun akademik berhasil dihapus",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
