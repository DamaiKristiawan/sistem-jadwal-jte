import { SIFAT_PRODI_LIST } from "@/lib/constants";
import {
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface MataKuliahInput {
  kode: string;
  nama: string;
  sks: number;
  semester: number;
  sifatProdi: string;
  jumlahPeserta: number;
}

export function validateMataKuliahInput(
  raw: unknown
): ValidationResult<MataKuliahInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const kode = asTrimmedString(obj.kode).toUpperCase();
  const nama = asTrimmedString(obj.nama);
  const sks = Number(obj.sks);
  const semester = Number(obj.semester);
  const sifatProdi = asTrimmedString(obj.sifatProdi);
  const rawPeserta =
    obj.jumlahPeserta === undefined ||
    obj.jumlahPeserta === null ||
    obj.jumlahPeserta === ""
      ? 0
      : Number(obj.jumlahPeserta);

  const errors: Record<string, string[]> = {};

  if (!kode) {
    errors.kode = ["Kode mata kuliah wajib diisi"];
  }
  if (!nama) {
    errors.nama = ["Nama mata kuliah wajib diisi"];
  }
  if (!Number.isInteger(sks) || sks < 1 || sks > 6) {
    errors.sks = ["SKS harus berupa angka bulat antara 1 sampai 6"];
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.semester = ["Semester harus berupa angka bulat antara 1 sampai 8"];
  }
  if (
    !sifatProdi ||
    !(SIFAT_PRODI_LIST as readonly string[]).includes(sifatProdi)
  ) {
    errors.sifatProdi = [
      `Sifat/Prodi harus salah satu dari: ${SIFAT_PRODI_LIST.join(", ")}`,
    ];
  }
  if (
    !Number.isInteger(rawPeserta) ||
    rawPeserta < 0 ||
    rawPeserta > 1000
  ) {
    errors.jumlahPeserta = [
      "Jumlah peserta harus berupa angka bulat antara 0 sampai 1000",
    ];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: { kode, nama, sks, semester, sifatProdi, jumlahPeserta: rawPeserta },
  };
}
