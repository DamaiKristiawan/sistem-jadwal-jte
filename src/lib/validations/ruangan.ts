import { JENIS_RUANGAN_LIST } from "@/lib/constants";
import {
  asBoolean,
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface RuanganInput {
  kode: string;
  nama: string;
  lokasi: string;
  jenis: string;
  lantai: number;
  aksesLansia: boolean;
  kapasitas: number;
}

export function validateRuanganInput(raw: unknown): ValidationResult<RuanganInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kode = asTrimmedString(obj.kode).toUpperCase();
  const nama = asTrimmedString(obj.nama);
  const lokasi = asTrimmedString(obj.lokasi);
  const jenisRaw = asTrimmedString(obj.jenis) || JENIS_RUANGAN_LIST[0];
  const lantai = Number(obj.lantai ?? 1);
  const aksesLansia = asBoolean(obj.aksesLansia, lantai === 1);
  const kapasitas = Number(obj.kapasitas ?? 40);

  const errors: Record<string, string[]> = {};

  if (!kode) {
    errors.kode = ["Kode ruangan wajib diisi"];
  }
  if (!nama) {
    errors.nama = ["Nama ruangan wajib diisi"];
  }
  if (lokasi.length > 120) {
    errors.lokasi = ["Lokasi ruangan maksimal 120 karakter"];
  }
  if (!(JENIS_RUANGAN_LIST as readonly string[]).includes(jenisRaw)) {
    errors.jenis = [
      `Jenis ruangan harus salah satu dari: ${JENIS_RUANGAN_LIST.join(", ")}`,
    ];
  }
  if (!Number.isInteger(lantai) || lantai < 1 || lantai > 20) {
    errors.lantai = ["Lantai harus berupa angka bulat antara 1 dan 20"];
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
      lokasi,
      jenis: jenisRaw,
      lantai,
      aksesLansia,
      kapasitas,
    },
  };
}
