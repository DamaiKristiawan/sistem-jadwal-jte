import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { ServiceError } from "@/services/master-data-service";
import type { BackupMetadata } from "@/types";

export interface BackupDataTables {
  tahunAkademik: Array<{
    id: string;
    nama: string;
    isActive: boolean;
  }>;
  ruangan: Array<{
    id: string;
    kode: string;
    nama: string;
    lokasi: string;
    jenis: string;
    lantai?: number;
    aksesLansia?: boolean;
    kapasitas: number;
  }>;
  dosen: Array<{
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia?: boolean;
  }>;
  mataKuliah: Array<{
    id: string;
    kode: string;
    nama: string;
    sks: number;
    semester: number;
    sifatProdi: string;
    jumlahPeserta: number;
  }>;
  slotJam: Array<{
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    label: string;
  }>;
  jadwal: Array<{
    id: string;
    tahunAkademikId: string;
    mataKuliahId: string;
    ruanganId: string;
    slotJamId: string;
    pjId: string;
    pd1Id: string | null;
    pd2Id: string | null;
    pd3Id: string | null;
    isLocked: boolean;
    keterangan: string | null;
  }>;
  jadwalKelas: Array<{
    id: string;
    jadwalId: string;
    kelas: string;
    jumlahMahasiswa: number;
  }>;
}

export interface BackupPayload {
  metadata: BackupMetadata;
  data: BackupDataTables;
}

export async function getDatabaseBackupSummary() {
  const [
    tahunAkademik,
    ruangan,
    dosen,
    mataKuliah,
    slotJam,
    jadwal,
    jadwalKelas,
    pengguna,
  ] = await Promise.all([
    prisma.tahunAkademik.count(),
    prisma.ruangan.count(),
    prisma.dosen.count(),
    prisma.mataKuliah.count(),
    prisma.slotJam.count(),
    prisma.jadwal.count(),
    prisma.jadwalKelas.count(),
    prisma.user.count(),
  ]);

  return {
    tahunAkademik,
    ruangan,
    dosen,
    mataKuliah,
    slotJam,
    jadwal,
    jadwalKelas,
    pengguna,
  };
}

/**
 * Exports a full JSON snapshot of academic master data and schedules (KNF-10).
 * User credential hashes are intentionally excluded for security (KNF-03).
 */
export async function exportDatabaseBackup(
  exportedBy?: string
): Promise<BackupPayload> {
  const [
    tahunAkademik,
    ruangan,
    dosen,
    mataKuliah,
    slotJam,
    jadwal,
    jadwalKelas,
  ] = await Promise.all([
    prisma.tahunAkademik.findMany({
      select: { id: true, nama: true, isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.ruangan.findMany({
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
      orderBy: { kode: "asc" },
    }),
    prisma.dosen.findMany({
      select: { id: true, nama: true, nip: true, status: true, isLansia: true },
      orderBy: { nama: "asc" },
    }),
    prisma.mataKuliah.findMany({
      select: {
        id: true,
        kode: true,
        nama: true,
        sks: true,
        semester: true,
        sifatProdi: true,
        jumlahPeserta: true,
      },
      orderBy: [{ semester: "asc" }, { kode: "asc" }],
    }),
    prisma.slotJam.findMany({
      select: {
        id: true,
        hari: true,
        jamMulai: true,
        jamSelesai: true,
        label: true,
      },
      orderBy: [{ hari: "asc" }, { jamMulai: "asc" }],
    }),
    prisma.jadwal.findMany({
      select: {
        id: true,
        tahunAkademikId: true,
        mataKuliahId: true,
        ruanganId: true,
        slotJamId: true,
        pjId: true,
        pd1Id: true,
        pd2Id: true,
        pd3Id: true,
        isLocked: true,
        keterangan: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.jadwalKelas.findMany({
      select: {
        id: true,
        jadwalId: true,
        kelas: true,
        jumlahMahasiswa: true,
      },
      orderBy: { kelas: "asc" },
    }),
  ]);

  return {
    metadata: {
      version: 1,
      appName: "sistem-jadwal-jte",
      exportedAt: new Date().toISOString(),
      exportedBy,
      counts: {
        tahunAkademik: tahunAkademik.length,
        ruangan: ruangan.length,
        dosen: dosen.length,
        mataKuliah: mataKuliah.length,
        slotJam: slotJam.length,
        jadwal: jadwal.length,
        jadwalKelas: jadwalKelas.length,
      },
    },
    data: {
      tahunAkademik,
      ruangan,
      dosen,
      mataKuliah,
      slotJam,
      jadwal,
      jadwalKelas,
    },
  };
}

function assertBackupPayload(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== "object") {
    throw new ServiceError("Format berkas backup JSON tidak valid.", 400);
  }
  const obj = raw as Record<string, unknown>;
  const metadata = obj.metadata as Record<string, unknown> | undefined;
  const data = obj.data as Record<string, unknown> | undefined;

  if (!metadata || metadata.appName !== "sistem-jadwal-jte") {
    throw new ServiceError(
      "Berkas backup tidak dikenali (metadata appName bukan sistem-jadwal-jte).",
      400
    );
  }

  if (!data || typeof data !== "object") {
    throw new ServiceError("Bagian data pada berkas backup tidak ditemukan.", 400);
  }

  const requiredTables: Array<keyof BackupDataTables> = [
    "tahunAkademik",
    "ruangan",
    "dosen",
    "mataKuliah",
    "slotJam",
    "jadwal",
    "jadwalKelas",
  ];

  for (const key of requiredTables) {
    if (!Array.isArray(data[key])) {
      throw new ServiceError(
        `Tabel "${key}" pada berkas backup tidak valid atau hilang.`,
        400
      );
    }
  }

  return obj as unknown as BackupPayload;
}

/**
 * Restores master data and schedules transactionally from a JSON backup snapshot (KNF-10).
 */
export async function restoreDatabaseBackup(
  rawPayload: unknown,
  mode: "merge" | "replace" = "merge"
) {
  const backup = assertBackupPayload(rawPayload);
  const { data } = backup;

  await prisma.$transaction(async (tx) => {
    if (mode === "replace") {
      await tx.jadwalKelas.deleteMany();
      await tx.jadwal.deleteMany();
      await tx.slotJam.deleteMany();
      await tx.mataKuliah.deleteMany();
      await tx.dosen.deleteMany();
      await tx.ruangan.deleteMany();
      await tx.tahunAkademik.deleteMany();

      if (data.tahunAkademik.length > 0) {
        await tx.tahunAkademik.createMany({ data: data.tahunAkademik });
      }
      if (data.ruangan.length > 0) {
        await tx.ruangan.createMany({
          data: data.ruangan.map((r) => ({
            id: r.id,
            kode: r.kode,
            nama: r.nama,
            lokasi: r.lokasi ?? "",
            jenis: r.jenis ?? "Ruang Kuliah",
            lantai: r.lantai ?? 1,
            aksesLansia: r.aksesLansia ?? true,
            kapasitas: r.kapasitas ?? 40,
          })),
        });
      }
      if (data.dosen.length > 0) {
        await tx.dosen.createMany({
          data: data.dosen.map((d) => ({
            id: d.id,
            nama: d.nama,
            nip: d.nip,
            status: d.status,
            isLansia: d.isLansia ?? false,
          })),
        });
      }
      if (data.mataKuliah.length > 0) {
        await tx.mataKuliah.createMany({
          data: data.mataKuliah.map((mk) => ({
            id: mk.id,
            kode: mk.kode,
            nama: mk.nama,
            sks: mk.sks,
            semester: mk.semester,
            sifatProdi: mk.sifatProdi,
            jumlahPeserta: mk.jumlahPeserta ?? 0,
          })),
        });
      }
      if (data.slotJam.length > 0) {
        await tx.slotJam.createMany({ data: data.slotJam });
      }
      if (data.jadwal.length > 0) {
        await tx.jadwal.createMany({ data: data.jadwal });
      }
      if (data.jadwalKelas.length > 0) {
        await tx.jadwalKelas.createMany({ data: data.jadwalKelas });
      }
      return;
    }

    // Merge mode: upsert records safely
    for (const ta of data.tahunAkademik) {
      await tx.tahunAkademik.upsert({
        where: { id: ta.id },
        update: { nama: ta.nama, isActive: ta.isActive },
        create: ta,
      });
    }
    for (const r of data.ruangan) {
      await tx.ruangan.upsert({
        where: { id: r.id },
        update: {
          kode: r.kode,
          nama: r.nama,
          lokasi: r.lokasi ?? "",
          jenis: r.jenis ?? "Ruang Kuliah",
          lantai: r.lantai ?? 1,
          aksesLansia: r.aksesLansia ?? true,
          kapasitas: r.kapasitas ?? 40,
        },
        create: {
          id: r.id,
          kode: r.kode,
          nama: r.nama,
          lokasi: r.lokasi ?? "",
          jenis: r.jenis ?? "Ruang Kuliah",
          lantai: r.lantai ?? 1,
          aksesLansia: r.aksesLansia ?? true,
          kapasitas: r.kapasitas ?? 40,
        },
      });
    }
    for (const d of data.dosen) {
      await tx.dosen.upsert({
        where: { id: d.id },
        update: {
          nama: d.nama,
          nip: d.nip,
          status: d.status,
          isLansia: d.isLansia ?? false,
        },
        create: {
          id: d.id,
          nama: d.nama,
          nip: d.nip,
          status: d.status,
          isLansia: d.isLansia ?? false,
        },
      });
    }
    for (const mk of data.mataKuliah) {
      await tx.mataKuliah.upsert({
        where: { id: mk.id },
        update: {
          kode: mk.kode,
          nama: mk.nama,
          sks: mk.sks,
          semester: mk.semester,
          sifatProdi: mk.sifatProdi,
          jumlahPeserta: mk.jumlahPeserta ?? 0,
        },
        create: {
          id: mk.id,
          kode: mk.kode,
          nama: mk.nama,
          sks: mk.sks,
          semester: mk.semester,
          sifatProdi: mk.sifatProdi,
          jumlahPeserta: mk.jumlahPeserta ?? 0,
        },
      });
    }
    for (const s of data.slotJam) {
      await tx.slotJam.upsert({
        where: { id: s.id },
        update: {
          hari: s.hari,
          jamMulai: s.jamMulai,
          jamSelesai: s.jamSelesai,
          label: s.label,
        },
        create: s,
      });
    }
    for (const j of data.jadwal) {
      await tx.jadwal.upsert({
        where: { id: j.id },
        update: {
          tahunAkademikId: j.tahunAkademikId,
          mataKuliahId: j.mataKuliahId,
          ruanganId: j.ruanganId,
          slotJamId: j.slotJamId,
          pjId: j.pjId,
          pd1Id: j.pd1Id,
          pd2Id: j.pd2Id,
          pd3Id: j.pd3Id,
          isLocked: j.isLocked,
          keterangan: j.keterangan,
        },
        create: j,
      });
    }
    for (const jk of data.jadwalKelas) {
      await tx.jadwalKelas.upsert({
        where: { id: jk.id },
        update: {
          jadwalId: jk.jadwalId,
          kelas: jk.kelas,
          jumlahMahasiswa: jk.jumlahMahasiswa,
        },
        create: jk,
      });
    }
  });

  invalidateMasterAndJadwalCache();

  return {
    mode,
    restoredCounts: backup.metadata.counts,
  };
}
