import { prisma } from "@/lib/prisma";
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
    slotJamId: input.slotJamId,
    dosenIds,
  });

  const conflictCheck = await checkScheduleConflict({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: input.slotJamId,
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
        slotJamId: input.slotJamId,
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
    slotJamId: input.slotJamId,
    dosenIds,
  });

  const conflictCheck = await checkScheduleConflict({
    tahunAkademikId,
    mataKuliahId: input.mataKuliahId,
    ruanganId: input.ruanganId,
    slotJamId: input.slotJamId,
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
        slotJamId: input.slotJamId,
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