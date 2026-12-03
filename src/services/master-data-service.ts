import bcrypt from "bcryptjs";
import { CACHE_TAG_MASTER, cachedQuery } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { HARI_ORDER, parseTimeToMinutes } from "@/lib/time";
import type { DosenInput } from "@/lib/validations/dosen";
import type { MataKuliahInput } from "@/lib/validations/mata-kuliah";
import type {
  CreatePenggunaInput,
  UpdatePenggunaInput,
} from "@/lib/validations/pengguna";
import type { RuanganInput } from "@/lib/validations/ruangan";
import type { SlotJamInput } from "@/lib/validations/slot-jam";
import type { TahunAkademikInput } from "@/lib/validations/tahun-akademik";
import type { SafeUser } from "@/types";

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

function mapPrismaError(err: unknown, fallback: string): never {
  if (err instanceof ServiceError) throw err;
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? (err as { code?: string }).code
      : undefined;

  if (code === "P2002") {
    throw new ServiceError("Data duplikat sudah ada di database.", 409);
  }
  if (code === "P2025") {
    throw new ServiceError("Data tidak ditemukan.", 404);
  }
  if (code === "P2003") {
    throw new ServiceError(
      "Data tidak dapat dihapus karena masih digunakan oleh jadwal lain.",
      409
    );
  }
  throw new ServiceError(fallback, 500);
}

// ==================== RUANGAN ====================
export const listRuangan = cachedQuery(
  async () => prisma.ruangan.findMany({ orderBy: { kode: "asc" } }),
  ["master-ruangan-list"],
  [CACHE_TAG_MASTER]
);

export const getRuanganById = cachedQuery(
  async (id: string) => prisma.ruangan.findUnique({ where: { id } }),
  ["master-ruangan-by-id"],
  [CACHE_TAG_MASTER]
);

export async function createRuangan(data: RuanganInput) {
  try {
    return await prisma.ruangan.create({ data });
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data ruangan");
  }
}

export async function updateRuangan(id: string, data: RuanganInput) {
  try {
    return await prisma.ruangan.update({ where: { id }, data });
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui data ruangan");
  }
}

export async function deleteRuangan(id: string) {
  try {
    return await prisma.ruangan.delete({ where: { id } });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus data ruangan");
  }
}

// ==================== DOSEN ====================
export const listDosen = cachedQuery(
  async () => prisma.dosen.findMany({ orderBy: { nama: "asc" } }),
  ["master-dosen-list"],
  [CACHE_TAG_MASTER]
);

export const getDosenById = cachedQuery(
  async (id: string) => prisma.dosen.findUnique({ where: { id } }),
  ["master-dosen-by-id"],
  [CACHE_TAG_MASTER]
);

export async function createDosen(data: DosenInput) {
  try {
    return await prisma.dosen.create({ data });
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data dosen");
  }
}

export async function updateDosen(id: string, data: DosenInput) {
  try {
    return await prisma.dosen.update({ where: { id }, data });
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui data dosen");
  }
}

export async function deleteDosen(id: string) {
  try {
    return await prisma.dosen.delete({ where: { id } });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus data dosen");
  }
}

// ==================== MATA KULIAH ====================
export const listMataKuliah = cachedQuery(
  async () =>
    prisma.mataKuliah.findMany({
      orderBy: [{ semester: "asc" }, { kode: "asc" }],
    }),
  ["master-mata-kuliah-list"],
  [CACHE_TAG_MASTER]
);

export const getMataKuliahById = cachedQuery(
  async (id: string) => prisma.mataKuliah.findUnique({ where: { id } }),
  ["master-mata-kuliah-by-id"],
  [CACHE_TAG_MASTER]
);

export async function createMataKuliah(data: MataKuliahInput) {
  try {
    return await prisma.mataKuliah.create({ data });
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data mata kuliah");
  }
}

export async function updateMataKuliah(id: string, data: MataKuliahInput) {
  try {
    return await prisma.mataKuliah.update({ where: { id }, data });
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui data mata kuliah");
  }
}

export async function deleteMataKuliah(id: string) {
  try {
    return await prisma.mataKuliah.delete({ where: { id } });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus data mata kuliah");
  }
}

// ==================== SLOT JAM ====================
export const listSlotJam = cachedQuery(
  async () => {
    const slots = await prisma.slotJam.findMany();
    return [...slots].sort((a, b) => {
      const dayDiff = (HARI_ORDER[a.hari] ?? 99) - (HARI_ORDER[b.hari] ?? 99);
      if (dayDiff !== 0) return dayDiff;
      return parseTimeToMinutes(a.jamMulai) - parseTimeToMinutes(b.jamMulai);
    });
  },
  ["master-slot-jam-list"],
  [CACHE_TAG_MASTER]
);

export const getSlotJamById = cachedQuery(
  async (id: string) => prisma.slotJam.findUnique({ where: { id } }),
  ["master-slot-jam-by-id"],
  [CACHE_TAG_MASTER]
);

export async function createSlotJam(data: SlotJamInput) {
  try {
    return await prisma.slotJam.create({ data });
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data slot jam");
  }
}

export async function updateSlotJam(id: string, data: SlotJamInput) {
  try {
    return await prisma.slotJam.update({ where: { id }, data });
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui data slot jam");
  }
}

export async function deleteSlotJam(id: string) {
  try {
    return await prisma.slotJam.delete({ where: { id } });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus data slot jam");
  }
}

// ==================== TAHUN AKADEMIK ====================
export const listTahunAkademik = cachedQuery(
  async () =>
    prisma.tahunAkademik.findMany({
      orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
    }),
  ["master-tahun-akademik-list"],
  [CACHE_TAG_MASTER]
);

export const getTahunAkademikById = cachedQuery(
  async (id: string) => prisma.tahunAkademik.findUnique({ where: { id } }),
  ["master-tahun-akademik-by-id"],
  [CACHE_TAG_MASTER]
);

export async function createTahunAkademik(data: TahunAkademikInput) {
  try {
    return await prisma.$transaction(async (tx) => {
      if (data.isActive) {
        await tx.tahunAkademik.updateMany({ data: { isActive: false } });
      }
      return tx.tahunAkademik.create({ data });
    });
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data tahun akademik");
  }
}

export async function updateTahunAkademik(
  id: string,
  data: TahunAkademikInput
) {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.tahunAkademik.findUnique({ where: { id } });
      if (!existing) {
        throw new ServiceError("Tahun akademik tidak ditemukan.", 404);
      }
      if (data.isActive) {
        await tx.tahunAkademik.updateMany({
          where: { id: { not: id } },
          data: { isActive: false },
        });
      }
      return tx.tahunAkademik.update({ where: { id }, data });
    });
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui tahun akademik");
  }
}

export async function activateTahunAkademik(id: string) {
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.tahunAkademik.findUnique({ where: { id } });
      if (!existing) {
        throw new ServiceError("Tahun akademik tidak ditemukan.", 404);
      }
      await tx.tahunAkademik.updateMany({
        where: { id: { not: id } },
        data: { isActive: false },
      });
      return tx.tahunAkademik.update({
        where: { id },
        data: { isActive: true },
      });
    });
  } catch (err) {
    mapPrismaError(err, "Gagal mengaktifkan tahun akademik");
  }
}

export async function deleteTahunAkademik(id: string) {
  try {
    const existing = await prisma.tahunAkademik.findUnique({ where: { id } });
    if (!existing) {
      throw new ServiceError("Tahun akademik tidak ditemukan.", 404);
    }
    if (existing.isActive) {
      throw new ServiceError(
        "Tahun akademik yang sedang aktif tidak boleh dihapus. Aktifkan semester lain terlebih dahulu.",
        400
      );
    }
    return await prisma.tahunAkademik.delete({ where: { id } });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus tahun akademik");
  }
}

// ==================== PENGGUNA (ADMIN & KAJUR) ====================
export async function listPengguna(): Promise<SafeUser[]> {
  const users = await prisma.user.findMany({
    select: USER_SELECT,
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });
  return users as SafeUser[];
}

export async function getPenggunaById(id: string): Promise<SafeUser | null> {
  const user = await prisma.user.findUnique({
    where: { id },
    select: USER_SELECT,
  });
  return (user as SafeUser | null) ?? null;
}

export async function createPengguna(
  data: CreatePenggunaInput
): Promise<SafeUser> {
  try {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
      },
      select: USER_SELECT,
    });
    return user as SafeUser;
  } catch (err) {
    mapPrismaError(err, "Gagal membuat data pengguna");
  }
}

export async function updatePengguna(
  id: string,
  data: UpdatePenggunaInput
): Promise<SafeUser> {
  try {
    const updateData: {
      name: string;
      email: string;
      role: "ADMIN" | "KAJUR";
      password?: string;
    } = {
      name: data.name,
      email: data.email,
      role: data.role,
    };

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: USER_SELECT,
    });
    return user as SafeUser;
  } catch (err) {
    mapPrismaError(err, "Gagal memperbarui data pengguna");
  }
}

export async function deletePengguna(id: string, currentUserId: string) {
  if (id === currentUserId) {
    throw new ServiceError("Tidak dapat menghapus akun yang sedang digunakan.", 400);
  }
  try {
    return await prisma.user.delete({
      where: { id },
      select: USER_SELECT,
    });
  } catch (err) {
    mapPrismaError(err, "Gagal menghapus pengguna");
  }
}
