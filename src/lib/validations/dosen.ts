import {
  asBoolean,
  asOptionalTrimmedString,
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface DosenInput {
  nama: string;
  nip: string | null;
  status: string;
  isLansia: boolean;
}

export function validateDosenInput(raw: unknown): ValidationResult<DosenInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const nama = asTrimmedString(obj.nama);
  const nip = asOptionalTrimmedString(obj.nip);
  const status = asTrimmedString(obj.status || "AKTIF").toUpperCase();
  const isLansia = asBoolean(obj.isLansia, false);

  const errors: Record<string, string[]> = {};

  if (!nama) {
    errors.nama = ["Nama dosen wajib diisi"];
  }
  if (nip && nip.length < 5) {
    errors.nip = ["NIP minimal 5 karakter jika diisi"];
  }
  if (!status) {
    errors.status = ["Status dosen wajib diisi"];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: { nama, nip, status, isLansia },
  };
}
