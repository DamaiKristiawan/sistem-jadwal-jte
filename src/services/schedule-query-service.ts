import type { Prisma } from "@prisma/client";
import {
  CACHE_TAG_JADWAL,
  CACHE_TAG_MASTER,
  cachedQuery,
} from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { HARI_ORDER, parseTimeToMinutes } from "@/lib/time";
import type { JadwalFilterParams, JadwalWithRelations } from "@/types";

export const JADWAL_INCLUDE = {
  tahunAkademik: {
    select: { id: true, nama: true, isActive: true },
  },
  mataKuliah: {
    select: {
      id: true,
      kode: true,
      nama: true,
      sks: true,
      semester: true,
      sifatProdi: true,
      jumlahPeserta: true,
    },
  },
  ruangan: {
    select: {
      id: true,
      kode: true,
      nama: true,
      lokasi: true,
      jenis: true,
      lantai: true,
      aksesLansia: true,
      kapasitas: true,
    },
  },
  slotJam: {
    select: {
      id: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      label: true,
    },
  },
  pj: {
    select: { id: true, nama: true, nip: true, status: true, isLansia: true },
  },
  pd1: {
    select: { id: true, nama: true, nip: true, status: true, isLansia: true },
  },
  pd2: {
    select: { id: true, nama: true, nip: true, status: true, isLansia: true },
  },
  pd3: {
    select: { id: true, nama: true, nip: true, status: true, isLansia: true },
  },
  kelas: {
    select: { id: true, jadwalId: true, kelas: true, jumlahMahasiswa: true },
    orderBy: { kelas: "asc" as const },
  },
} as const;

export const getActiveTahunAkademik = cachedQuery(
  async () => {
    const active = await prisma.tahunAkademik.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });
    if (active) return active;

    return prisma.tahunAkademik.findFirst({
      orderBy: { createdAt: "desc" },
    });
  },
  ["active-tahun-akademik"],
  [CACHE_TAG_MASTER]
);

export async function resolveTahunAkademikId(
  tahunAkademikId?: string
): Promise<string | null> {
  if (tahunAkademikId) return tahunAkademikId;
  const active = await getActiveTahunAkademik();
  return active?.id ?? null;
}

function sortJadwalList(rows: JadwalWithRelations[]): JadwalWithRelations[] {
  return [...rows].sort((a, b) => {
    const dayDiff =
      (HARI_ORDER[a.slotJam.hari] ?? 99) - (HARI_ORDER[b.slotJam.hari] ?? 99);
    if (dayDiff !== 0) return dayDiff;

    const timeDiff =
      parseTimeToMinutes(a.slotJam.jamMulai) -
      parseTimeToMinutes(b.slotJam.jamMulai);
    if (timeDiff !== 0) return timeDiff;

    return a.ruangan.kode.localeCompare(b.ruangan.kode);
  });
}

const getPublicSchedulesCached = cachedQuery(
  async (
    targetTahunAkademikId: string,
    filters: JadwalFilterParams
  ): Promise<JadwalWithRelations[]> => {
    const andConditions: Prisma.JadwalWhereInput[] = [
      { tahunAkademikId: targetTahunAkademikId },
    ];

    if (filters.ruanganId) {
      andConditions.push({ ruanganId: filters.ruanganId });
    }
    if (filters.mataKuliahId) {
      andConditions.push({ mataKuliahId: filters.mataKuliahId });
    }
    if (filters.hari) {
      andConditions.push({ slotJam: { hari: filters.hari } });
    }
    if (filters.dosenId) {
      andConditions.push({
        OR: [
          { pjId: filters.dosenId },
          { pd1Id: filters.dosenId },
          { pd2Id: filters.dosenId },
          { pd3Id: filters.dosenId },
        ],
      });
    }
    if (filters.semester !== undefined) {
      andConditions.push({ mataKuliah: { semester: filters.semester } });
    }
    if (filters.sifatProdi) {
      andConditions.push({ mataKuliah: { sifatProdi: filters.sifatProdi } });
    }
    if (filters.kelas) {
      andConditions.push({
        kelas: { some: { kelas: filters.kelas.toUpperCase() } },
      });
    }
    if (filters.isLocked !== undefined) {
      andConditions.push({ isLocked: filters.isLocked });
    }
    if (filters.search) {
      const q = filters.search.trim();
      andConditions.push({
        OR: [
          { mataKuliah: { nama: { contains: q } } },
          { mataKuliah: { kode: { contains: q } } },
          { ruangan: { kode: { contains: q } } },
          { ruangan: { nama: { contains: q } } },
          { pj: { nama: { contains: q } } },
          { pd1: { nama: { contains: q } } },
          { pd2: { nama: { contains: q } } },
          { pd3: { nama: { contains: q } } },
        ],
      });
    }

    const rows = await prisma.jadwal.findMany({
      where: { AND: andConditions },
      include: JADWAL_INCLUDE,
    });

    return sortJadwalList(rows as unknown as JadwalWithRelations[]);
  },
  ["public-schedules"],
  [CACHE_TAG_JADWAL, CACHE_TAG_MASTER]
);

/**
 * Queries schedules with multi-parameter filtering, defaulting to the active TahunAkademik.
 */
export async function getPublicSchedules(
  filters: JadwalFilterParams = {}
): Promise<JadwalWithRelations[]> {
  const targetTahunAkademikId = await resolveTahunAkademikId(
    filters.tahunAkademikId
  );

  if (!targetTahunAkademikId) {
    return [];
  }

  return getPublicSchedulesCached(targetTahunAkademikId, {
    tahunAkademikId: targetTahunAkademikId,
    hari: filters.hari,
    ruanganId: filters.ruanganId,
    mataKuliahId: filters.mataKuliahId,
    dosenId: filters.dosenId,
    semester: filters.semester,
    sifatProdi: filters.sifatProdi,
    kelas: filters.kelas,
    search: filters.search,
    isLocked: filters.isLocked,
  });
}

export const getScheduleById = cachedQuery(
  async (id: string): Promise<JadwalWithRelations | null> => {
    const row = await prisma.jadwal.findUnique({
      where: { id },
      include: JADWAL_INCLUDE,
    });
    return (row as unknown as JadwalWithRelations | null) ?? null;
  },
  ["schedule-by-id"],
  [CACHE_TAG_JADWAL, CACHE_TAG_MASTER]
);

export const getFilterOptions = cachedQuery(
  async () => {
    const [
      tahunAkademikList,
      activeTahunAkademik,
      ruanganList,
      dosenList,
      mataKuliahList,
      slotJamList,
    ] = await Promise.all([
      prisma.tahunAkademik.findMany({ orderBy: { createdAt: "desc" } }),
      getActiveTahunAkademik(),
      prisma.ruangan.findMany({ orderBy: { kode: "asc" } }),
      prisma.dosen.findMany({ orderBy: { nama: "asc" } }),
      prisma.mataKuliah.findMany({
        orderBy: [{ semester: "asc" }, { kode: "asc" }],
      }),
      prisma.slotJam.findMany({
        orderBy: [{ hari: "asc" }, { jamMulai: "asc" }],
      }),
    ]);

    const sortedSlots = [...slotJamList].sort((a, b) => {
      const dayDiff = (HARI_ORDER[a.hari] ?? 99) - (HARI_ORDER[b.hari] ?? 99);
      if (dayDiff !== 0) return dayDiff;
      return parseTimeToMinutes(a.jamMulai) - parseTimeToMinutes(b.jamMulai);
    });

    return {
      tahunAkademikList,
      activeTahunAkademik,
      ruanganList,
      dosenList,
      mataKuliahList,
      slotJamList: sortedSlots,
    };
  },
  ["filter-options"],
  [CACHE_TAG_MASTER]
);

const getDashboardStatsCached = cachedQuery(
  async (targetId: string | null) => {
    const [
      totalRuangan,
      totalDosen,
      totalMataKuliah,
      totalSlotJam,
      totalJadwal,
      lockedJadwal,
    ] = await Promise.all([
      prisma.ruangan.count(),
      prisma.dosen.count(),
      prisma.mataKuliah.count(),
      prisma.slotJam.count(),
      targetId ? prisma.jadwal.count({ where: { tahunAkademikId: targetId } }) : 0,
      targetId
        ? prisma.jadwal.count({
            where: { tahunAkademikId: targetId, isLocked: true },
          })
        : 0,
    ]);

    return {
      tahunAkademikId: targetId,
      totalRuangan,
      totalDosen,
      totalMataKuliah,
      totalSlotJam,
      totalJadwal,
      lockedJadwal,
    };
  },
  ["dashboard-stats"],
  [CACHE_TAG_JADWAL, CACHE_TAG_MASTER]
);

export async function getDashboardStats(tahunAkademikId?: string) {
  const targetId = await resolveTahunAkademikId(tahunAkademikId);
  return getDashboardStatsCached(targetId);
}
