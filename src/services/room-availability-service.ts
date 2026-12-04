import {
  CACHE_TAG_JADWAL,
  CACHE_TAG_MASTER,
  cachedQuery,
} from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import {
  getIndonesianDayName,
  isTimeOverlap,
  isValidTimeString,
  normalizeTimeString,
  parseTimeToMinutes,
} from "@/lib/time";
import {
  JADWAL_INCLUDE,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type { FreeRoomQueryParams, JadwalWithRelations } from "@/types";

export interface RoomAvailabilityResult {
  tahunAkademikId: string | null;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  totalRooms: number;
  totalAvailable: number;
  availableRooms: Array<{
    id: string;
    kode: string;
    nama: string;
    lokasi: string;
    jenis: string;
    lantai: number;
    aksesLansia: boolean;
    kapasitas: number;
  }>;
  occupiedRooms: Array<{
    ruangan: {
      id: string;
      kode: string;
      nama: string;
      lokasi: string;
      jenis: string;
      lantai: number;
      aksesLansia: boolean;
      kapasitas: number;
    };
    schedules: Array<{
      id: string;
      mataKuliah: string;
      slotJam: string;
      kelas: string[];
      pj: string;
    }>;
  }>;
}

const findAvailableRoomsCached = cachedQuery(
  async (
    tahunAkademikId: string | null,
    hari: string,
    jamMulai: string,
    jamSelesai: string,
    minKapasitas: number | null
  ): Promise<RoomAvailabilityResult> => {
    const [rooms, sameDaySchedules] = await Promise.all([
      prisma.ruangan.findMany({
        where: {
          ...(minKapasitas !== null
            ? { kapasitas: { gte: minKapasitas } }
            : {}),
        },
        orderBy: [{ kode: "asc" }],
      }),
      tahunAkademikId
        ? (prisma.jadwal.findMany({
            where: {
              tahunAkademikId,
              slotJam: { hari },
            },
            include: JADWAL_INCLUDE,
          }) as unknown as Promise<JadwalWithRelations[]>)
        : Promise.resolve([] as JadwalWithRelations[]),
    ]);

    const overlappingByRoom = new Map<string, JadwalWithRelations[]>();

    for (const schedule of sameDaySchedules) {
      if (
        isTimeOverlap(
          jamMulai,
          jamSelesai,
          schedule.slotJam.jamMulai,
          schedule.slotJam.jamSelesai
        )
      ) {
        const list = overlappingByRoom.get(schedule.ruanganId) ?? [];
        list.push(schedule);
        overlappingByRoom.set(schedule.ruanganId, list);
      }
    }

    const availableRooms: RoomAvailabilityResult["availableRooms"] = [];
    const occupiedRooms: RoomAvailabilityResult["occupiedRooms"] = [];

    for (const room of rooms) {
      const conflicts = overlappingByRoom.get(room.id);
      if (!conflicts || conflicts.length === 0) {
        availableRooms.push({
          id: room.id,
          kode: room.kode,
          nama: room.nama,
          lokasi: room.lokasi,
          jenis: room.jenis,
          lantai: room.lantai,
          aksesLansia: room.aksesLansia,
          kapasitas: room.kapasitas,
        });
      } else {
        occupiedRooms.push({
          ruangan: {
            id: room.id,
            kode: room.kode,
            nama: room.nama,
            lokasi: room.lokasi,
            jenis: room.jenis,
            lantai: room.lantai,
            aksesLansia: room.aksesLansia,
            kapasitas: room.kapasitas,
          },
          schedules: conflicts.map((c) => ({
            id: c.id,
            mataKuliah: `${c.mataKuliah.kode} - ${c.mataKuliah.nama}`,
            slotJam: c.slotJam.label,
            kelas: c.kelas.map((k) => k.kelas),
            pj: c.pj.nama,
          })),
        });
      }
    }

    return {
      tahunAkademikId,
      hari,
      jamMulai,
      jamSelesai,
      totalRooms: rooms.length,
      totalAvailable: availableRooms.length,
      availableRooms,
      occupiedRooms,
    };
  },
  ["available-rooms"],
  [CACHE_TAG_JADWAL, CACHE_TAG_MASTER]
);

/**
 * Finds rooms that are 100% free during [jamMulai, jamSelesai] on the specified (or today's) day.
 */
export async function findAvailableRooms(
  params: Partial<FreeRoomQueryParams> = {}
): Promise<RoomAvailabilityResult> {
  const detectedDay = getIndonesianDayName();
  const hari =
    params.hari?.trim() || (detectedDay === "Minggu" ? "Senin" : detectedDay);
  const jamMulaiRaw = params.jamMulai?.trim() || "07:30";
  const jamSelesaiRaw = params.jamSelesai?.trim() || "09:10";

  if (!isValidTimeString(jamMulaiRaw) || !isValidTimeString(jamSelesaiRaw)) {
    throw new Error(
      "Format jamMulai atau jamSelesai harus HH:mm (contoh: 07:30)"
    );
  }

  const jamMulai = normalizeTimeString(jamMulaiRaw);
  const jamSelesai = normalizeTimeString(jamSelesaiRaw);

  if (parseTimeToMinutes(jamMulai) >= parseTimeToMinutes(jamSelesai)) {
    throw new Error("jamSelesai harus lebih besar dari jamMulai");
  }

  const tahunAkademikId = await resolveTahunAkademikId(params.tahunAkademikId);
  return findAvailableRoomsCached(
    tahunAkademikId,
    hari,
    jamMulai,
    jamSelesai,
    params.minKapasitas ?? null
  );
}
