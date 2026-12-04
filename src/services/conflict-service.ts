import { prisma } from "@/lib/prisma";
import { getProdiGroup, getProdiLabel } from "@/lib/prodi";
import {
  getRecommendedDurationMinutes,
  getSlotDurationMinutes,
  isTimeOverlap,
  isValidTimeString,
  normalizeTimeString,
  parseTimeToMinutes,
} from "@/lib/time";
import {
  JADWAL_INCLUDE,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type {
  CapacityCheck,
  ConflictCheckInput,
  ConflictCheckResult,
  ConflictItem,
  DurationCheck,
  JadwalWithRelations,
} from "@/types";

function formatDosenNames(jadwal: JadwalWithRelations): string[] {
  return [jadwal.pj, jadwal.pd1, jadwal.pd2, jadwal.pd3]
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .map((d) => d.nama);
}

function toExistingScheduleSummary(
  jadwal: JadwalWithRelations
): ConflictItem["existingSchedule"] {
  return {
    id: jadwal.id,
    mataKuliah: {
      kode: jadwal.mataKuliah.kode,
      nama: jadwal.mataKuliah.nama,
      semester: jadwal.mataKuliah.semester,
    },
    ruangan: {
      id: jadwal.ruangan.id,
      kode: jadwal.ruangan.kode,
      nama: jadwal.ruangan.nama,
    },
    slotJam: {
      id: jadwal.slotJam.id,
      hari: jadwal.slotJam.hari,
      jamMulai: jadwal.slotJam.jamMulai,
      jamSelesai: jadwal.slotJam.jamSelesai,
      label: jadwal.slotJam.label,
    },
    kelas: jadwal.kelas.map((k) => k.kelas),
    dosen: formatDosenNames(jadwal),
  };
}

/**
 * Membandingkan total mahasiswa seluruh kelas gabungan (atau estimasi peserta MK)
 * dengan kapasitas ruangan.
 */
async function checkCapacity(
  input: Partial<ConflictCheckInput>,
  fallbackMataKuliahPeserta = 0
): Promise<CapacityCheck | null> {
  if (!input.ruanganId) return null;

  const selectedKelas = Array.from(
    new Set(
      (input.kelas ?? []).map((k) => k.trim().toUpperCase()).filter(Boolean)
    )
  );
  const jumlah = input.jumlahMahasiswa ?? {};
  const totalFromKelas = selectedKelas.reduce(
    (sum, k) => sum + (jumlah[k] ?? 0),
    0
  );

  const total =
    totalFromKelas > 0 ? totalFromKelas : fallbackMataKuliahPeserta;
  const source: CapacityCheck["source"] =
    totalFromKelas > 0 ? "KELAS" : "MATA_KULIAH";

  if (total <= 0) return null;

  const ruangan = await prisma.ruangan.findUnique({
    where: { id: input.ruanganId },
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
  });
  if (!ruangan) return null;

  return {
    exceeded: total > ruangan.kapasitas,
    totalMahasiswa: total,
    source,
    ruangan,
  };
}

function buildDurationCheck(
  sks: number | undefined,
  jamMulai: string | undefined,
  jamSelesai: string | undefined
): DurationCheck | null {
  if (!sks || !jamMulai || !jamSelesai) return null;
  const requiredMinutes = getRecommendedDurationMinutes(sks);
  const slotMinutes = getSlotDurationMinutes(jamMulai, jamSelesai);
  return {
    sks,
    requiredMinutes,
    slotMinutes,
    isShort: slotMinutes < requiredMinutes,
  };
}

/**
 * Checks real-time schedule conflicts (Ruangan, Dosen team, Mata Kuliah, Kelas+Prodi+Semester)
 * using interval overlap: StartA < EndB && EndA > StartB on the same day & academic year.
 * Also reports room capacity sufficiency and SKS-based slot duration compatibility.
 */
export async function checkScheduleConflict(
  input: Partial<ConflictCheckInput>
): Promise<ConflictCheckResult> {
  const targetMataKuliah = input.mataKuliahId
    ? await prisma.mataKuliah.findUnique({ where: { id: input.mataKuliahId } })
    : null;

  const hasCustomSlot = Boolean(
    !input.slotJamId &&
      input.customHari &&
      input.customJamMulai &&
      input.customJamSelesai &&
      isValidTimeString(input.customJamMulai) &&
      isValidTimeString(input.customJamSelesai) &&
      parseTimeToMinutes(input.customJamMulai) <
        parseTimeToMinutes(input.customJamSelesai)
  );

  if (!input.slotJamId && !hasCustomSlot) {
    const capacity = await checkCapacity(
      input,
      targetMataKuliah?.jumlahPeserta ?? 0
    );
    return { hasConflict: false, conflicts: [], capacity, duration: null };
  }

  const [capacity, tahunAkademikId, dbSlot] = await Promise.all([
    checkCapacity(input, targetMataKuliah?.jumlahPeserta ?? 0),
    resolveTahunAkademikId(input.tahunAkademikId),
    input.slotJamId
      ? prisma.slotJam.findUnique({ where: { id: input.slotJamId } })
      : Promise.resolve(null),
  ]);

  const targetSlot = dbSlot
    ? dbSlot
    : hasCustomSlot
    ? {
        hari: input.customHari!,
        jamMulai: normalizeTimeString(input.customJamMulai!),
        jamSelesai: normalizeTimeString(input.customJamSelesai!),
      }
    : null;

  const duration = buildDurationCheck(
    targetMataKuliah?.sks,
    targetSlot?.jamMulai,
    targetSlot?.jamSelesai
  );

  if (!tahunAkademikId || !targetSlot) {
    return { hasConflict: false, conflicts: [], capacity, duration };
  }

  const sameDaySchedules = (await prisma.jadwal.findMany({
    where: {
      tahunAkademikId,
      slotJam: { hari: targetSlot.hari },
      ...(input.excludeJadwalId ? { id: { not: input.excludeJadwalId } } : {}),
    },
    include: JADWAL_INCLUDE,
  })) as unknown as JadwalWithRelations[];

  const overlappingSchedules = sameDaySchedules.filter((existing) =>
    isTimeOverlap(
      targetSlot.jamMulai,
      targetSlot.jamSelesai,
      existing.slotJam.jamMulai,
      existing.slotJam.jamSelesai
    )
  );

  if (overlappingSchedules.length === 0) {
    return { hasConflict: false, conflicts: [], capacity, duration };
  }

  const inputDosenIds = [
    input.pjId,
    input.pd1Id,
    input.pd2Id,
    input.pd3Id,
  ].filter((id): id is string => Boolean(id && id.trim() !== ""));

  const inputKelasSet = new Set(
    (input.kelas ?? []).map((k) => k.trim().toUpperCase()).filter(Boolean)
  );

  const targetProdiGroup = targetMataKuliah
    ? getProdiGroup(targetMataKuliah.sifatProdi, targetMataKuliah.kode)
    : null;

  const conflicts: ConflictItem[] = [];

  for (const existing of overlappingSchedules) {
    const summary = toExistingScheduleSummary(existing);

    // 1. Bentrok Ruangan
    if (input.ruanganId && existing.ruanganId === input.ruanganId) {
      conflicts.push({
        type: "RUANGAN",
        message: `Ruangan ${existing.ruangan.kode} (${existing.ruangan.nama}) sudah digunakan oleh ${existing.mataKuliah.kode} - ${existing.mataKuliah.nama} pada hari ${existing.slotJam.hari} (${existing.slotJam.label}).`,
        existingSchedule: summary,
      });
    }

    // 2. Bentrok Tim Dosen (PJ, PD1, PD2, PD3)
    if (inputDosenIds.length > 0) {
      const existingDosenPairs: Array<{ id: string; nama: string; peran: string }> = [
        { id: existing.pj.id, nama: existing.pj.nama, peran: "PJ" },
      ];
      if (existing.pd1) {
        existingDosenPairs.push({
          id: existing.pd1.id,
          nama: existing.pd1.nama,
          peran: "PD1",
        });
      }
      if (existing.pd2) {
        existingDosenPairs.push({
          id: existing.pd2.id,
          nama: existing.pd2.nama,
          peran: "PD2",
        });
      }
      if (existing.pd3) {
        existingDosenPairs.push({
          id: existing.pd3.id,
          nama: existing.pd3.nama,
          peran: "PD3",
        });
      }

      const seenConflictingDosen = new Set<string>();
      for (const dosenId of inputDosenIds) {
        const match = existingDosenPairs.find((d) => d.id === dosenId);
        if (match && !seenConflictingDosen.has(match.id)) {
          seenConflictingDosen.add(match.id);
          conflicts.push({
            type: "DOSEN",
            message: `Dosen ${match.nama} sudah terjadwal mengajar (${match.peran}) pada ${existing.mataKuliah.kode} - ${existing.mataKuliah.nama} di ruang ${existing.ruangan.kode} (${existing.slotJam.hari}, ${existing.slotJam.label}).`,
            existingSchedule: summary,
          });
        }
      }
    }

    // 3. Bentrok Mata Kuliah & Kelas: kelompok mahasiswa = prodi + semester + kelas
    if (targetMataKuliah) {
      const existingKelas = existing.kelas.map((k) => k.kelas.toUpperCase());
      const overlappingKelas = existingKelas.filter((k) =>
        inputKelasSet.has(k)
      );

      if (
        existing.mataKuliahId === targetMataKuliah.id &&
        (inputKelasSet.size === 0 || overlappingKelas.length > 0)
      ) {
        const kelasSuffix =
          overlappingKelas.length > 0
            ? ` (Kelas ${overlappingKelas.join(", ")})`
            : "";
        conflicts.push({
          type: "MATA_KULIAH",
          message: `Mata kuliah ${existing.mataKuliah.kode} - ${existing.mataKuliah.nama}${kelasSuffix} sudah terjadwal di ruang ${existing.ruangan.kode} pada ${existing.slotJam.hari}, ${existing.slotJam.label}.`,
          existingSchedule: summary,
        });
      } else if (
        targetProdiGroup &&
        inputKelasSet.size > 0 &&
        existing.mataKuliah.semester === targetMataKuliah.semester &&
        getProdiGroup(
          existing.mataKuliah.sifatProdi,
          existing.mataKuliah.kode
        ) === targetProdiGroup &&
        overlappingKelas.length > 0
      ) {
        conflicts.push({
          type: "KELAS",
          message: `Kelas ${overlappingKelas.join(", ")} ${getProdiLabel(targetProdiGroup)} Semester ${targetMataKuliah.semester} sudah memiliki jadwal ${existing.mataKuliah.kode} - ${existing.mataKuliah.nama} di ruang ${existing.ruangan.kode} (${existing.slotJam.hari}, ${existing.slotJam.label}).`,
          existingSchedule: summary,
        });
      }
    }
  }

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
    capacity,
    duration,
  };
}