import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import {
  parseFreeRoomQueryParams,
  parseJadwalFilterParams,
} from "@/lib/search-params";
import { findAvailableRooms } from "@/services/room-availability-service";
import {
  getActiveTahunAkademik,
  getPublicSchedules,
} from "@/services/schedule-query-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const filters = parseJadwalFilterParams(searchParams);
    const includeFreeRooms =
      searchParams.get("includeFreeRooms") === "true" ||
      (searchParams.has("jamMulai") && searchParams.has("jamSelesai"));

    const [activeTahunAkademik, schedules, roomAvailability] = await Promise.all([
      getActiveTahunAkademik(),
      getPublicSchedules(filters),
      includeFreeRooms
        ? findAvailableRooms(parseFreeRoomQueryParams(searchParams))
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      ok: true,
      data: {
        tahunAkademik: activeTahunAkademik,
        total: schedules.length,
        schedules,
        ...(roomAvailability ? { roomAvailability } : {}),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
