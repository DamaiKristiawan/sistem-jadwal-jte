import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { requireAdminApi } from "@/lib/dal";
import {
  exportDatabaseBackup,
  restoreDatabaseBackup,
} from "@/services/backup-service";

export async function GET() {
  const { session, errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const payload = await exportDatabaseBackup(session.email);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `backup-jadwal-jte-${dateStamp}.json`;

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = await safeParseJsonBody(request);
    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const mode = body.mode === "replace" ? "replace" : "merge";
    const payload = body.backup ?? body;

    const result = await restoreDatabaseBackup(payload, mode);
    return NextResponse.json({
      ok: true,
      message: `Pemulihan data (${mode === "replace" ? "Ganti Penuh" : "Gabung"}) berhasil dijalankan.`,
      data: result,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
