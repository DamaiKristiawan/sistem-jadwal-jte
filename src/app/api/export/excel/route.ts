import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { parseJadwalFilterParams } from "@/lib/search-params";
import { generateScheduleExcelBuffer } from "@/services/export-excel-service";

export async function GET(request: NextRequest) {
  try {
    const filters = parseJadwalFilterParams(request.nextUrl.searchParams);
    const buffer = await generateScheduleExcelBuffer(filters);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="jadwal-jte.xlsx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
