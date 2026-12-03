import { prisma } from "@/lib/prisma";
import { getProdiGroup, getProdiLabel } from "@/lib/prodi";
import { isTimeOverlap } from "@/lib/time";
import {
  JADWAL_INCLUDE,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type {
  CapacityCheck,
  ConflictCheckInput,
  ConflictCheckResult,
  ConflictItem,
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
 * Membandingkan total mahasiswa seluruh kelas gabungan dengan kapasitas ruangan.
 * Mengembalikan null bila ruangan belum dipilih atau jumlah mahasiswa belum diisi.
 */
async function checkCapacity(
  input: Partial<ConflictCheckInput>
): Promise<CapacityCheck | null> {
  if (!input.ruanganId) return null;

  const selectedKelas = Array.from(
    new Set(
      (input.kelas ?? []).map((k) => k.trim().toUpperCase()).filter(Boolean)
    )
  );
  const jumlah = input.jumlahMahasiswa ?? {};
  const total = selectedKelas.reduce((sum, k) => sum + (jumlah[k] ?? 0), 0);

  if (total <= 0) return null;

  const ruangan = await prisma.ruangan.findUnique({
    where: { id: input.ruanganId },
    select: { id: true, kode: true, nama: true, kapasitas: true },
  });
  if (!ruangan) return null;

  return {
    exceeded: total > ruangan.kapasitas,
    totalMahasiswa: total,
    ruangan,
  };
}

/**
 * Checks real-time schedule conflicts (Ruangan, Dosen team, Kelas+Prodi+Semester)
 * using interval overlap: StartA < EndB && EndA > StartB on the same day & academic year.
 * Also reports whether the room capacity is enough for the merged classes.
 */
export async function checkScheduleConflict(
  input: Partial<ConflictCheckInput>
): Promise<ConflictCheckResult> {
  if (!input.slotJamId) {
    const capacity = await checkCapacity(input);
    return { hasConflict: false, conflicts: [], capacity };
  }

  const [capacity, tahunAkademikId, targetSlot, targetMataKuliah] =
    await Promise.all([
      checkCapacity(input),
      resolveTahunAkademikId(input.tahunAkademikId),
      prisma.slotJam.findUnique({ where: { id: input.slotJamId } }),
      input.mataKuliahId
        ? prisma.mataKuliah.findUnique({ where: { id: input.mataKuliahId } })
        : Promise.resolve(null),
    ]);

  if (!tahunAkademikId || !targetSlot) {
    return { hasConflict: false, conflicts: [], capacity };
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
    return { hasConflict: false, conflicts: [], capacity };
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

    // 3. Bentrok Kelas: kelompok mahasiswa = prodi + semester + kelas
    if (
      targetMataKuliah &&
      targetProdiGroup &&
      inputKelasSet.size > 0 &&
      existing.mataKuliah.semester === targetMataKuliah.semester &&
      getProdiGroup(existing.mataKuliah.sifatProdi, existing.mataKuliah.kode) ===
        targetProdiGroup
    ) {
      const overlappingKelas = existing.kelas
        .map((k) => k.kelas.toUpperCase())
        .filter((k) => inputKelasSet.has(k));

      if (overlappingKelas.length > 0) {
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
  };
}