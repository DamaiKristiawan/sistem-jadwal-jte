import { NextResponse, type NextRequest } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { invalidateJadwalCache } from "@/lib/cache";
import { requireAdminApi } from "@/lib/dal";
import { parseJadwalFilterParams } from "@/lib/search-params";
import { validateJadwalInput } from "@/lib/validations/jadwal";
import { createJadwal } from "@/services/jadwal-mutation-service";
import { getPublicSchedules } from "@/services/schedule-query-service";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const filters = parseJadwalFilterParams(request.nextUrl.searchParams);
    const data = await getPublicSchedules(filters);
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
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
    const data = await createJadwal(parsed.data);
    invalidateJadwalCache();
    return NextResponse.json(
      { ok: true, message: "Jadwal berhasil disimpan", data },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
