import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { requireAdminApi } from "@/lib/dal";
import { validateUpdatePenggunaInput } from "@/lib/validations/pengguna";
import {
  deletePengguna,
  getPenggunaById,
  updatePengguna,
} from "@/services/master-data-service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const data = await getPenggunaById(id);
    if (!data) {
      return NextResponse.json(
        { ok: false, message: "Pengguna tidak ditemukan" },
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

  const parsed = validateUpdatePenggunaInput(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.message, errors: parsed.errors },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const data = await updatePengguna(id, parsed.data);
    return NextResponse.json({
      ok: true,
      message: "Pengguna berhasil diperbarui",
      data,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  return PUT(request, context);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    await deletePengguna(id, session.userId);
    return NextResponse.json({
      ok: true,
      message: "Pengguna berhasil dihapus",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
