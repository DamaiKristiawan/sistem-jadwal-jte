import {
  asBoolean,
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface TahunAkademikInput {
  nama: string;
  isActive: boolean;
}

export function validateTahunAkademikInput(
  raw: unknown
): ValidationResult<TahunAkademikInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const nama = asTrimmedString(obj.nama);
  const isActive = asBoolean(obj.isActive, false);

  const errors: Record<string, string[]> = {};
  if (!nama) {
    errors.nama = ["Nama tahun akademik wajib diisi"];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: { nama, isActive },
  };
}
