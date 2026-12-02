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
  pjId: string;
  pd1Id: string | null;
  pd2Id: string | null;
  pd3Id: string | null;
  kelas: string[];
  isLocked: boolean;
  keterangan: string | null;
}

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

export function validateJadwalInput(raw: unknown): ValidationResult<JadwalInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const tahunAkademikId = asOptionalTrimmedString(obj.tahunAkademikId) ?? undefined;
  const mataKuliahId = asTrimmedString(obj.mataKuliahId);
  const ruanganId = asTrimmedString(obj.ruanganId);
  const slotJamId = asTrimmedString(obj.slotJamId);
  const pjId = asTrimmedString(obj.pjId);
  const pd1Id = asOptionalTrimmedString(obj.pd1Id);
  const pd2Id = asOptionalTrimmedString(obj.pd2Id);
  const pd3Id = asOptionalTrimmedString(obj.pd3Id);
  const kelas = normalizeKelasArray(obj.kelas);
  const isLocked = asBoolean(obj.isLocked, false);
  const keterangan = asOptionalTrimmedString(obj.keterangan);

  const errors: Record<string, string[]> = {};

  if (!mataKuliahId) errors.mataKuliahId = ["Mata kuliah wajib dipilih"];
  if (!ruanganId) errors.ruanganId = ["Ruangan wajib dipilih"];
  if (!slotJamId) errors.slotJamId = ["Slot jam wajib dipilih"];
  if (!pjId) errors.pjId = ["Dosen Penanggung Jawab (PJ) wajib dipilih"];
  if (kelas.length === 0) {
    errors.kelas = ["Minimal satu kelas harus dipilih (contoh: A, B, C, D, atau 2020)"];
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
      pjId,
      pd1Id,
      pd2Id,
      pd3Id,
      kelas,
      isLocked,
      keterangan,
    },
  };
}
