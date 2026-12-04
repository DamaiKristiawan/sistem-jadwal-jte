import {
  CACHE_TAG_JADWAL,
  CACHE_TAG_MASTER,
  cachedQuery,
} from "@/lib/cache";
import { HARI_LIST } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { parseTimeToMinutes } from "@/lib/time";
import {
  getPublicSchedules,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type { JadwalWithRelations } from "@/types";

export interface MatrixScheduleData {
  tahunAkademikId: string | null;
  hari: string;
  ruanganList: Array<{
    id: string;
    kode: string;
    nama: string;
    lokasi: string;
    jenis: string;
    kapasitas: number;
  }>;
  slotJamList: Array<{
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    label: string;
  }>;
  cells: Record<string, JadwalWithRelations[]>;
}

const getScheduleMatrixCached = cachedQuery(
  async (
    tahunAkademikId: string | null,
    hari: string
  ): Promise<MatrixScheduleData> => {
    const [ruanganList, rawSlots, schedules] = await Promise.all([
      prisma.ruangan.findMany({ orderBy: { kode: "asc" } }),
      prisma.slotJam.findMany({ where: { hari } }),
      getPublicSchedules({
        tahunAkademikId: tahunAkademikId ?? undefined,
        hari,
      }),
    ]);

    const slotJamList = [...rawSlots].sort(
      (a, b) => parseTimeToMinutes(a.jamMulai) - parseTimeToMinutes(b.jamMulai)
    );

    const cells: Record<string, JadwalWithRelations[]> = {};
    for (const schedule of schedules) {
      const key = `${schedule.ruanganId}::${schedule.slotJamId}`;
      const list = cells[key] ?? [];
      list.push(schedule);
      cells[key] = list;
    }

    return {
      tahunAkademikId,
      hari,
      ruanganList,
      slotJamList,
      cells,
    };
  },
  ["schedule-matrix"],
  [CACHE_TAG_JADWAL, CACHE_TAG_MASTER]
);

/**
 * Builds a room x time-slot grid for the requested day (defaults to Senin).
 */
export async function getScheduleMatrix(
  params: {
    tahunAkademikId?: string;
    hari?: string;
  } = {}
): Promise<MatrixScheduleData> {
  const hari =
    params.hari && (HARI_LIST as readonly string[]).includes(params.hari)
      ? params.hari
      : HARI_LIST[0];

  const tahunAkademikId = await resolveTahunAkademikId(params.tahunAkademikId);
  return getScheduleMatrixCached(tahunAkademikId, hari);
}
