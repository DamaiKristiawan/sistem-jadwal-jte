import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { parseJadwalFilterParams } from "@/lib/search-params";
import { generateSchedulePdfBuffer } from "@/services/export-pdf-service";

export async function GET(request: NextRequest) {
  try {
    const filters = parseJadwalFilterParams(request.nextUrl.searchParams);
    const buffer = await generateSchedulePdfBuffer(filters);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="jadwal-jte.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
