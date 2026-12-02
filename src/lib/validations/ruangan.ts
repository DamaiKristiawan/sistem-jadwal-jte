import {
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface RuanganInput {
  kode: string;
  nama: string;
  kapasitas: number;
}

export function validateRuanganInput(raw: unknown): ValidationResult<RuanganInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kode = asTrimmedString(obj.kode).toUpperCase();
  const nama = asTrimmedString(obj.nama);
  const kapasitas = Number(obj.kapasitas ?? 40);

  const errors: Record<string, string[]> = {};

  if (!kode) {
    errors.kode = ["Kode ruangan wajib diisi"];
  }
  if (!nama) {
    errors.nama = ["Nama ruangan wajib diisi"];
  }
  if (!Number.isInteger(kapasitas) || kapasitas < 1 || kapasitas > 500) {
    errors.kapasitas = ["Kapasitas harus berupa angka bulat antara 1 dan 500"];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: {
      kode,
      nama,
      kapasitas,
    },
  };
}
