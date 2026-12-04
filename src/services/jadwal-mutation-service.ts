import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { formatTimeLabel } from "@/lib/time";
import type { JadwalInput } from "@/lib/validations/jadwal";
import { checkScheduleConflict } from "@/services/conflict-service";
import { ServiceError } from "@/services/master-data-service";
import {
  JADWAL_INCLUDE,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type {
  CapacityCheck,
  ConflictItem,
  JadwalWithRelations,
} from "@/types";

export class ConflictError extends Error {
  status = 409;
  conflicts: ConflictItem[];

  constructor(message: string, conflicts: ConflictItem[]) {
    super(message);
    this.conflicts = conflicts;
  }
}

function assertCapacityEnough(capacity: CapacityCheck | null | undefined) {
  if (capacity?.exceeded) {
    const kurang = capacity.totalMahasiswa - capacity.ruangan.kapasitas;
    throw new ServiceError(
      `Kapasitas ruangan ${capacity.ruangan.kode} (${capacity.ruangan.kapasitas} kursi) tidak cukup untuk ${capacity.totalMahasiswa} mahasiswa (kurang ${kurang} kursi). Pilih ruangan yang lebih besar atau kurangi kelas gabungan.`,
      422
    );
  }
}

function buildKelasRows(input: JadwalInput) {
  return input.kelas.map((kelas) => ({
    kelas,
    jumlahMahasiswa: input.jumlahMahasiswa[kelas] ?? 0,
  }));
}

async function assertReferencesExist(params: {
  tahunAkademikId: string;
  mataKuliahId: string;
  ruanganId: string;
  slotJamId: string;
  dosenIds: string[];
}) {
  const [ta, mk, ruang, slot, dosenCount] = await Promise.all([
    prisma.tahunAkademik.findUnique({ where: { id: params.tahunAkademikId } }),
    prisma.mataKuliah.findUnique({ where: { id: params.mataKuliahId } }),
    prisma.ruangan.findUnique({ where: { id: params.ruanganId } }),
    prisma.slotJam.findUnique({ where: { id: params.slotJamId } }),
    prisma.dosen.count({ where: { id: { in: params.dosenIds } } }),
  ]);

  if (!ta) throw new ServiceError("Tahun akademik tidak ditemukan.", 404);
  if (!mk) throw new ServiceError("Mata kuliah tidak ditemukan.", 404);
  if (!ruang) throw new ServiceError("Ruangan tidak ditemukan.", 404);
  if (!slot) throw new ServiceError("Slot jam tidak ditemukan.", 404);
  if (dosenCount !== params.dosenIds.length) {
    throw new ServiceError("Salah satu dosen pada tim pengajar tidak ditemukan.", 404);
  }
}

async function resolveOrCreateSlotJamId(
  slotJamId: string,
  customSlot?: JadwalInput["customSlot"]
): Promise<string> {
  if (slotJamId) return slotJamId;
  if (!customSlot) {
    throw new ServiceError("Slot jam wajib dipilih.", 400);
  }

  const label = formatTimeLabel(customSlot.jamMulai, customSlot.jamSelesai);
  const slot = await prisma.slotJam.upsert({
    where: {
      hari_jamMulai_jamSelesai: {
        hari: customSlot.hari,
        jamMulai: customSlot.jamMulai,
        jamSelesai: customSlot.jamSelesai,
      },
    },
    update: {},
    create: {
      hari: customSlot.hari,
      jamMulai: customSlot.jamMulai,
      jamSelesai: customSlot.jamSelesai,
      label,
    },
  });

  invalidateMasterAndJadwalCache();
  return slot.id;
}

/**
 * Creates a schedule and its multi-class JadwalKelas rows inside one Prisma transaction
 * after running full anti-conflict and capacity validation.
 */
export async function createJadwal(
  input: JadwalInput
): Promise<JadwalWithRelations> {
  const tahunAkademikId = await resolveTahunAkademikId(input.tahunAkademikId);
  if (!tahunAkademikId) {
    throw new ServiceError(
      "Belum ada Tahun Akademik yang aktif. Silakan buat atau aktifkan Tahun Akademik terlebih dahulu.",
      400
    );
  }

  const resolvedSlotJamId = await resolveOrCreateSlotJamId(
    input.slotJamId,
    input.customSlot
  );

  const dosenIds = [
    input.pjId,
    input.pd1Id,
    input.pd2Id,
    input.pd3Id,
  ].filter((id): id is string => Boolean(id));

  await assertReferencesExist({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: resolvedSlotJamId,
    dosenIds,
  });

  const conflictCheck = await checkScheduleConflict({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: resolvedSlotJamId,
    pjId: input.pjId,
    pd1Id: input.pd1Id,
    pd2Id: input.pd2Id,
    pd3Id: input.pd3Id,
    kelas: input.kelas,
    jumlahMahasiswa: input.jumlahMahasiswa,
  });

  if (conflictCheck.hasConflict) {
    throw new ConflictError(
      conflictCheck.conflicts[0]?.message ||
        "Jadwal bentrok terdeteksi! Ruangan, dosen, atau kelas tersebut sudah terjadwal pada hari dan jam yang sama.",
      conflictCheck.conflicts
    );
  }

  assertCapacityEnough(conflictCheck.capacity);

  const created = await prisma.$transaction(async (tx) => {
    return tx.jadwal.create({
      data: {
        tahunAkademikId,
        mataKuliahId: input.mataKuliahId,
        ruanganId: input.ruanganId,
        slotJamId: resolvedSlotJamId,
        pjId: input.pjId,
        pd1Id: input.pd1Id,
        pd2Id: input.pd2Id,
        pd3Id: input.pd3Id,
        isLocked: input.isLocked,
        keterangan: input.keterangan,
        kelas: {
          create: buildKelasRows(input),
        },
      },
      include: JADWAL_INCLUDE,
    });
  });

  return created as unknown as JadwalWithRelations;
}

/**
 * Updates an existing schedule and replaces its multi-class JadwalKelas rows transactionally
 * after running anti-conflict and capacity validation (excluding itself).
 */
export async function updateJadwal(
  id: string,
  input: JadwalInput
): Promise<JadwalWithRelations> {
  const existing = await prisma.jadwal.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Jadwal tidak ditemukan.", 404);
  }

  if (existing.isLocked && input.isLocked !== false) {
    throw new ServiceError(
      "Jadwal sedang dikunci. Buka kunci terlebih dahulu sebelum mengubah jadwal.",
      423
    );
  }

  const tahunAkademikId =
    input.tahunAkademikId ?? existing.tahunAkademikId;

  const resolvedSlotJamId = await resolveOrCreateSlotJamId(
    input.slotJamId,
    input.customSlot
  );

  const dosenIds = [
    input.pjId,
    input.pd1Id,
    input.pd2Id,
    input.pd3Id,
  ].filter((d): d is string => Boolean(d));

  await assertReferencesExist({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: resolvedSlotJamId,
    dosenIds,
  });

  const conflictCheck = await checkScheduleConflict({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: resolvedSlotJamId,
    pjId: input.pjId,
    pd1Id: input.pd1Id,
    pd2Id: input.pd2Id,
    pd3Id: input.pd3Id,
    kelas: input.kelas,
    jumlahMahasiswa: input.jumlahMahasiswa,
    excludeJadwalId: id,
  });

  if (conflictCheck.hasConflict) {
    throw new ConflictError(
      conflictCheck.conflicts[0]?.message ||
        "Jadwal bentrok terdeteksi! Ruangan, dosen, atau kelas tersebut sudah terjadwal pada hari dan jam yang sama.",
      conflictCheck.conflicts
    );
  }

  assertCapacityEnough(conflictCheck.capacity);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.jadwalKelas.deleteMany({ where: { jadwalId: id } });

    return tx.jadwal.update({
      where: { id },
      data: {
        tahunAkademikId,
        mataKuliahId: input.mataKuliahId,
        ruanganId: input.ruanganId,
        slotJamId: resolvedSlotJamId,
        pjId: input.pjId,
        pd1Id: input.pd1Id,
        pd2Id: input.pd2Id,
        pd3Id: input.pd3Id,
        isLocked: input.isLocked,
        keterangan: input.keterangan,
        kelas: {
          create: buildKelasRows(input),
        },
      },
      include: JADWAL_INCLUDE,
    });
  });

  return updated as unknown as JadwalWithRelations;
}

export async function toggleLockJadwal(
  id: string,
  isLocked?: boolean
): Promise<JadwalWithRelations> {
  const existing = await prisma.jadwal.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Jadwal tidak ditemukan.", 404);
  }

  const updated = await prisma.jadwal.update({
    where: { id },
    data: {
      isLocked: isLocked !== undefined ? isLocked : !existing.isLocked,
    },
    include: JADWAL_INCLUDE,
  });

  return updated as unknown as JadwalWithRelations;
}

export async function deleteJadwal(id: string): Promise<void> {
  const existing = await prisma.jadwal.findUnique({ where: { id } });
  if (!existing) {
    throw new ServiceError("Jadwal tidak ditemukan.", 404);
  }
  if (existing.isLocked) {
    throw new ServiceError(
      "Jadwal sedang dikunci. Buka kunci terlebih dahulu sebelum menghapus.",
      423
    );
  }

  await prisma.jadwal.delete({ where: { id } });
}

/**
 * Copies non-conflicting schedules from one TahunAkademik to another.
 */
export async function copySchedulesBetweenYears(
  sourceTahunAkademikId: string,
  targetTahunAkademikId: string
): Promise<{ copiedCount: number; skippedCount: number }> {
  if (!sourceTahunAkademikId || !targetTahunAkademikId) {
    throw new ServiceError(
      "Semester asal dan semester tujuan wajib dipilih.",
      400
    );
  }
  if (sourceTahunAkademikId === targetTahunAkademikId) {
    throw new ServiceError(
      "Semester asal dan semester tujuan tidak boleh sama.",
      400
    );
  }

  const [sourceTA, targetTA] = await Promise.all([
    prisma.tahunAkademik.findUnique({ where: { id: sourceTahunAkademikId } }),
    prisma.tahunAkademik.findUnique({ where: { id: targetTahunAkademikId } }),
  ]);
  if (!sourceTA) throw new ServiceError("Semester asal tidak ditemukan.", 404);
  if (!targetTA) throw new ServiceError("Semester tujuan tidak ditemukan.", 404);

  const sourceSchedules = await prisma.jadwal.findMany({
    where: { tahunAkademikId: sourceTahunAkademikId },
    include: { kelas: true },
  });

  if (sourceSchedules.length === 0) {
    throw new ServiceError(
      `Belum ada jadwal pada ${sourceTA.nama} untuk disalin.`,
      400
    );
  }

  let copiedCount = 0;
  let skippedCount = 0;

  for (const item of sourceSchedules) {
    const jumlahMahasiswa: Record<string, number> = {};
    const kelasList = item.kelas.map((k) => {
      jumlahMahasiswa[k.kelas] = k.jumlahMahasiswa;
      return k.kelas;
    });

    const conflict = await checkScheduleConflict({
      tahunAkademikId: targetTahunAkademikId,
      mataKuliahId: item.mataKuliahId,
      ruanganId: item.ruanganId,
      slotJamId: item.slotJamId,
      pjId: item.pjId,
      pd1Id: item.pd1Id,
      pd2Id: item.pd2Id,
      pd3Id: item.pd3Id,
      kelas: kelasList,
      jumlahMahasiswa,
    });

    if (conflict.hasConflict) {
      skippedCount += 1;
      continue;
    }

    await prisma.jadwal.create({
      data: {
        tahunAkademikId: targetTahunAkademikId,
        mataKuliahId: item.mataKuliahId,
        ruanganId: item.ruanganId,
        slotJamId: item.slotJamId,
        pjId: item.pjId,
        pd1Id: item.pd1Id,
        pd2Id: item.pd2Id,
        pd3Id: item.pd3Id,
        isLocked: false,
        keterangan: item.keterangan,
        kelas: {
          create: item.kelas.map((k) => ({
            kelas: k.kelas,
            jumlahMahasiswa: k.jumlahMahasiswa,
          })),
        },
      },
    });
    copiedCount += 1;
  }

  invalidateMasterAndJadwalCache();
  return { copiedCount, skippedCount };
}