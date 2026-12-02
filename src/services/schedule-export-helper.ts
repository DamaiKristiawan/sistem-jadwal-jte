import { prisma } from "@/lib/prisma";
import type { JadwalFilterParams, JadwalWithRelations } from "@/types";

export const OFFICIAL_EXPORT_HEADERS = [
  "HARI",
  "JAM",
  "KODE",
  "MATA KULIAH",
  "SKS",
  "PJ",
  "PD1",
  "PD2",
  "PD3",
  "RUANG",
  "SMT",
  "W/P",
] as const;

export interface OfficialScheduleRow {
  hari: string;
  jam: string;
  kode: string;
  mataKuliah: string;
  sks: number;
  pj: string;
  pd1: string;
  pd2: string;
  pd3: string;
  ruang: string;
  smt: number;
  wp: string;
}

function formatRuangDisplay(ruangan: { kode: string; nama: string }): string {
  const nama = ruangan.nama.trim();
  if (nama.toLowerCase().startsWith("ruang ")) {
    return ruangan.kode;
  }
  if (nama.length > 0 && nama.length <= 22) {
    return nama;
  }
  return ruangan.kode;
}

/**
 * Expands multi-class Jadwal records into per-class rows matching the official 12-column JTE format.
 */
export function expandSchedulesToOfficialRows(
  schedules: JadwalWithRelations[],
  filters: JadwalFilterParams = {}
): OfficialScheduleRow[] {
  const rows: OfficialScheduleRow[] = [];
  const activeKelasFilter = filters.kelas?.trim().toUpperCase();

  for (const item of schedules) {
    const matchedKelas = activeKelasFilter
      ? item.kelas.filter((k) => k.kelas.toUpperCase() === activeKelasFilter)
      : item.kelas;

    const ruang = formatRuangDisplay(item.ruangan);

    if (matchedKelas.length === 0) {
      rows.push({
        hari: item.slotJam.hari,
        jam: item.slotJam.label,
        kode: item.mataKuliah.kode,
        mataKuliah: item.mataKuliah.nama,
        sks: item.mataKuliah.sks,
        pj: item.pj.nama,
        pd1: item.pd1?.nama ?? "-",
        pd2: item.pd2?.nama ?? "",
        pd3: item.pd3?.nama ?? "",
        ruang,
        smt: item.mataKuliah.semester,
        wp: item.mataKuliah.sifatProdi,
      });
      continue;
    }

    for (const kelasItem of matchedKelas) {
      rows.push({
        hari: item.slotJam.hari,
        jam: item.slotJam.label,
        kode: item.mataKuliah.kode,
        mataKuliah: `${item.mataKuliah.nama} ${kelasItem.kelas}`,
        sks: item.mataKuliah.sks,
        pj: item.pj.nama,
        pd1: item.pd1?.nama ?? "-",
        pd2: item.pd2?.nama ?? "",
        pd3: item.pd3?.nama ?? "",
        ruang,
        smt: item.mataKuliah.semester,
        wp: item.mataKuliah.sifatProdi,
      });
    }
  }

  return rows;
}

/**
 * Formats active filter parameters into a readable label for official document headers.
 */
export async function describeActiveFilters(
  filters: JadwalFilterParams = {}
): Promise<string | null> {
  const parts: string[] = [];

  if (filters.hari) parts.push(`Hari: ${filters.hari}`);
  if (filters.semester !== undefined) parts.push(`Semester: ${filters.semester}`);
  if (filters.sifatProdi) parts.push(`Prodi: ${filters.sifatProdi}`);
  if (filters.kelas) parts.push(`Kelas: ${filters.kelas.toUpperCase()}`);
  if (filters.search) parts.push(`Pencarian: "${filters.search}"`);

  const [ruangan, mataKuliah, dosen] = await Promise.all([
    filters.ruanganId
      ? prisma.ruangan.findUnique({
          where: { id: filters.ruanganId },
          select: { kode: true },
        })
      : Promise.resolve(null),
    filters.mataKuliahId
      ? prisma.mataKuliah.findUnique({
          where: { id: filters.mataKuliahId },
          select: { kode: true, nama: true },
        })
      : Promise.resolve(null),
    filters.dosenId
      ? prisma.dosen.findUnique({
          where: { id: filters.dosenId },
          select: { nama: true },
        })
      : Promise.resolve(null),
  ]);

  if (ruangan) parts.push(`Ruang: ${ruangan.kode}`);
  if (mataKuliah) parts.push(`MK: ${mataKuliah.kode} - ${mataKuliah.nama}`);
  if (dosen) parts.push(`Dosen: ${dosen.nama}`);

  return parts.length > 0 ? parts.join(" | ") : null;
}

export function formatPrintTimestamp(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
