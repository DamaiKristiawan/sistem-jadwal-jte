import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getScheduleMatrix } from "@/services/matrix-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const data = await getScheduleMatrix({
      tahunAkademikId: searchParams.get("tahunAkademikId") ?? undefined,
      hari: searchParams.get("hari") ?? undefined,
    });

    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return handleApiError(err);
  }
}
