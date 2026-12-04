export type UserRole = "ADMIN" | "KAJUR";

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface JadwalWithRelations {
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
  createdAt: Date;
  updatedAt: Date;
  tahunAkademik: {
    id: string;
    nama: string;
    isActive: boolean;
  };
  mataKuliah: {
    id: string;
    kode: string;
    nama: string;
    sks: number;
    semester: number;
    sifatProdi: string;
    jumlahPeserta: number;
  };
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
  slotJam: {
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    label: string;
  };
  pj: {
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia: boolean;
  };
  pd1: {
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia: boolean;
  } | null;
  pd2: {
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia: boolean;
  } | null;
  pd3: {
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia: boolean;
  } | null;
  kelas: Array<{
    id: string;
    jadwalId: string;
    kelas: string;
    jumlahMahasiswa: number;
  }>;
}

export type ConflictType = "RUANGAN" | "DOSEN" | "KELAS" | "MATA_KULIAH";

export interface ConflictItem {
  type: ConflictType;
  message: string;
  existingSchedule: {
    id: string;
    mataKuliah: {
      kode: string;
      nama: string;
      semester: number;
    };
    ruangan: {
      id: string;
      kode: string;
      nama: string;
    };
    slotJam: {
      id: string;
      hari: string;
      jamMulai: string;
      jamSelesai: string;
      label: string;
    };
    kelas: string[];
    dosen: string[];
  };
}

export interface ConflictCheckInput {
  tahunAkademikId?: string;
  mataKuliahId: string;
  ruanganId: string;
  slotJamId: string;
  customHari?: string;
  customJamMulai?: string;
  customJamSelesai?: string;
  pjId: string;
  pd1Id?: string | null;
  pd2Id?: string | null;
  pd3Id?: string | null;
  kelas: string[];
  /** Jumlah mahasiswa per kelas, contoh: { A: 30, B: 28 } */
  jumlahMahasiswa?: Record<string, number>;
  excludeJadwalId?: string;
}

export interface CapacityCheck {
  exceeded: boolean;
  totalMahasiswa: number;
  source: "KELAS" | "MATA_KULIAH";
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
}

export interface DurationCheck {
  sks: number;
  requiredMinutes: number;
  slotMinutes: number;
  isShort: boolean;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: ConflictItem[];
  /** null = kapasitas belum bisa dicek (jumlah mahasiswa belum diisi / ruangan belum dipilih) */
  capacity?: CapacityCheck | null;
  duration?: DurationCheck | null;
}

export type RoomPriorityTier = "UTAMA" | "ALTERNATIF" | "TIDAK_MEMENUHI";

export interface RoomRecommendation {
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
  priorityRank: number;
  priorityTier: RoomPriorityTier;
  priorityLabel: string;
  score: number;
  isAvailable: boolean;
  isCapacityEnough: boolean;
  targetPeserta: number;
  remainingSeats: number;
  utilizationPercent: number | null;
  reason: string;
  occupiedBy?: string;
}

export interface ScheduleAuditIssue {
  jadwalId: string;
  type:
    | "CAPACITY_EXCEEDED"
    | "DURATION_MISMATCH"
    | "CONFLICT"
    | "ELDERLY_ACCESS_MISMATCH";
  severity: "high" | "medium";
  title: string;
  description: string;
  mataKuliah: string;
  slotLabel: string;
  ruanganKode: string;
}

export interface BackupMetadata {
  version: number;
  appName: string;
  exportedAt: string;
  exportedBy?: string;
  counts: {
    tahunAkademik: number;
    ruangan: number;
    dosen: number;
    mataKuliah: number;
    slotJam: number;
    jadwal: number;
    jadwalKelas: number;
  };
}

export interface JadwalFilterParams {
  tahunAkademikId?: string;
  hari?: string;
  ruanganId?: string;
  mataKuliahId?: string;
  dosenId?: string;
  semester?: number;
  sifatProdi?: string;
  kelas?: string;
  search?: string;
  isLocked?: boolean;
}

export interface FreeRoomQueryParams {
  tahunAkademikId?: string;
  hari?: string;
  jamMulai: string;
  jamSelesai: string;
  minKapasitas?: number;
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  conflicts?: ConflictItem[];
}

export interface ActionResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
  conflicts?: ConflictItem[];
}