import { HARI_LIST } from "@/lib/constants";
import {
  isValidTimeString,
  normalizeTimeString,
  parseTimeToMinutes,
} from "@/lib/time";
import {
  asBoolean,
  asOptionalTrimmedString,
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface JadwalInput {
  tahunAkademikId?: string;
  mataKuliahId: string;
  ruanganId: string;
  slotJamId: string;
  customSlot?: {
    hari: string;
    jamMulai: string;
    jamSelesai: string;
  };
  pjId: string;
  pd1Id: string | null;
  pd2Id: string | null;
  pd3Id: string | null;
  kelas: string[];
  /** Jumlah mahasiswa per kelas, contoh: { A: 30, B: 28 } */
  jumlahMahasiswa: Record<string, number>;
  isLocked: boolean;
  keterangan: string | null;
}

const MAX_MAHASISWA_PER_KELAS = 1000;

function normalizeKelasArray(rawKelas: unknown): string[] {
  if (Array.isArray(rawKelas)) {
    const unique = new Set(
      rawKelas
        .map((item) => (typeof item === "string" ? item.trim().toUpperCase() : ""))
        .filter(Boolean)
    );
    return Array.from(unique);
  }
  if (typeof rawKelas === "string") {
    const unique = new Set(
      rawKelas
        .split(",")
        .map((item) => item.trim().toUpperCase())
        .filter(Boolean)
    );
    return Array.from(unique);
  }
  return [];
}

function normalizeJumlahMahasiswa(
  raw: unknown,
  kelas: string[]
): { value: Record<string, number>; error: string | null } {
  const source: Record<string, unknown> = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
      source[key.trim().toUpperCase()] = val;
    }
  }

  const value: Record<string, number> = {};
  for (const k of kelas) {
    const rawValue = source[k];
    if (rawValue === undefined || rawValue === null || rawValue === "") {
      value[k] = 0;
      continue;
    }

    const parsed = Number(rawValue);
    if (
      !Number.isInteger(parsed) ||
      parsed < 0 ||
      parsed > MAX_MAHASISWA_PER_KELAS
    ) {
      return {
        value,
        error: `Jumlah mahasiswa kelas ${k} harus bilangan bulat antara 0 dan ${MAX_MAHASISWA_PER_KELAS}.`,
      };
    }
    value[k] = parsed;
  }

  return { value, error: null };
}

export function validateJadwalInput(raw: unknown): ValidationResult<JadwalInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const tahunAkademikId = asOptionalTrimmedString(obj.tahunAkademikId) ?? undefined;
  const mataKuliahId = asTrimmedString(obj.mataKuliahId);
  const ruanganId = asTrimmedString(obj.ruanganId);
  const slotJamId = asTrimmedString(obj.slotJamId);
  const customHari = asTrimmedString(obj.customHari);
  const customJamMulaiRaw = asTrimmedString(obj.customJamMulai);
  const customJamSelesaiRaw = asTrimmedString(obj.customJamSelesai);
  const pjId = asTrimmedString(obj.pjId);
  const pd1Id = asOptionalTrimmedString(obj.pd1Id);
  const pd2Id = asOptionalTrimmedString(obj.pd2Id);
  const pd3Id = asOptionalTrimmedString(obj.pd3Id);
  const kelas = normalizeKelasArray(obj.kelas);
  const jumlah = normalizeJumlahMahasiswa(obj.jumlahMahasiswa, kelas);
  const isLocked = asBoolean(obj.isLocked, false);
  const keterangan = asOptionalTrimmedString(obj.keterangan);

  const errors: Record<string, string[]> = {};

  if (!mataKuliahId) errors.mataKuliahId = ["Mata kuliah wajib dipilih"];
  if (!ruanganId) errors.ruanganId = ["Ruangan wajib dipilih"];

  let customSlot: JadwalInput["customSlot"];
  if (!slotJamId) {
    if (customHari || customJamMulaiRaw || customJamSelesaiRaw) {
      if (!(HARI_LIST as readonly string[]).includes(customHari)) {
        errors.slotJamId = ["Hari perkuliahan tidak valid"];
      } else if (
        !isValidTimeString(customJamMulaiRaw) ||
        !isValidTimeString(customJamSelesaiRaw)
      ) {
        errors.slotJamId = ["Format jam mulai dan selesai harus HH:mm"];
      } else if (
        parseTimeToMinutes(customJamMulaiRaw) >=
        parseTimeToMinutes(customJamSelesaiRaw)
      ) {
        errors.slotJamId = ["Jam selesai harus lebih besar dari jam mulai"];
      } else {
        customSlot = {
          hari: customHari,
          jamMulai: normalizeTimeString(customJamMulaiRaw),
          jamSelesai: normalizeTimeString(customJamSelesaiRaw),
        };
      }
    } else {
      errors.slotJamId = ["Slot jam wajib dipilih atau atur jam mulai/selesai"];
    }
  }
  if (!pjId) errors.pjId = ["Dosen Penanggung Jawab (PJ) wajib dipilih"];
  if (kelas.length === 0) {
    errors.kelas = ["Minimal satu kelas harus dipilih (contoh: A, B, C, D, atau 2020)"];
  }
  if (jumlah.error) {
    errors.jumlahMahasiswa = [jumlah.error];
  }

  const dosenTeam = [pjId, pd1Id, pd2Id, pd3Id].filter((id): id is string => Boolean(id));
  if (new Set(dosenTeam).size !== dosenTeam.length) {
    errors.pjId = ["Dosen dalam satu tim pengajar tidak boleh duplikat"];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: {
      tahunAkademikId,
      mataKuliahId,
      ruanganId,
      slotJamId,
      customSlot,
      pjId,
      pd1Id,
      pd2Id,
      pd3Id,
      kelas,
      jumlahMahasiswa: jumlah.value,
      isLocked,
      keterangan,
    },
  };
}