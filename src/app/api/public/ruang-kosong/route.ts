import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { parseFreeRoomQueryParams } from "@/lib/search-params";
import { findAvailableRooms } from "@/services/room-availability-service";

export async function GET(request: NextRequest) {
  try {
    const params = parseFreeRoomQueryParams(request.nextUrl.searchParams);
    const result = await findAvailableRooms(params);
    return NextResponse.json({
      ok: true,
      data: result,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memeriksa ruangan kosong";
    if (
      msg.includes("Format jam") ||
      msg.includes("jamSelesai harus lebih besar")
    ) {
      return NextResponse.json({ ok: false, message: msg }, { status: 400 });
    }
    return handleApiError(err);
  }
}
