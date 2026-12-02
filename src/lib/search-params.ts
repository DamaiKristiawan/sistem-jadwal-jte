import type {
  FreeRoomQueryParams,
  JadwalFilterParams,
} from "@/types";
import { getIndonesianDayName } from "@/lib/time";

type RawSearchParams =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function getParam(params: RawSearchParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) {
    const val = params.get(key);
    return val && val.trim() !== "" ? val.trim() : undefined;
  }
  const raw = params[key];
  const val = Array.isArray(raw) ? raw[0] : raw;
  return val && val.trim() !== "" ? val.trim() : undefined;
}

/**
 * Parses URL or page searchParams into structured schedule filters.
 */
export function parseJadwalFilterParams(
  params: RawSearchParams
): JadwalFilterParams {
  const semesterRaw = getParam(params, "semester");
  const semesterNum = semesterRaw ? Number(semesterRaw) : undefined;
  const isLockedRaw = getParam(params, "isLocked");

  return {
    tahunAkademikId: getParam(params, "tahunAkademikId"),
    hari: getParam(params, "hari"),
    ruanganId: getParam(params, "ruanganId"),
    mataKuliahId: getParam(params, "mataKuliahId"),
    dosenId: getParam(params, "dosenId"),
    semester:
      semesterNum !== undefined && Number.isInteger(semesterNum) && semesterNum > 0
        ? semesterNum
        : undefined,
    sifatProdi: getParam(params, "sifatProdi"),
    kelas: getParam(params, "kelas"),
    search: getParam(params, "search") ?? getParam(params, "q"),
    isLocked:
      isLockedRaw === "true"
        ? true
        : isLockedRaw === "false"
        ? false
        : undefined,
  };
}

/**
 * Parses URL or page searchParams into free-room query parameters.
 */
export function parseFreeRoomQueryParams(
  params: RawSearchParams
): FreeRoomQueryParams {
  const minKapasitasRaw = getParam(params, "minKapasitas");
  const minKapasitasNum = minKapasitasRaw ? Number(minKapasitasRaw) : undefined;
  const hariParam = getParam(params, "hari");
  const detectedDay = getIndonesianDayName();

  return {
    tahunAkademikId: getParam(params, "tahunAkademikId"),
    hari: hariParam ?? (detectedDay === "Minggu" ? "Senin" : detectedDay),
    jamMulai: getParam(params, "jamMulai") ?? "07:30",
    jamSelesai: getParam(params, "jamSelesai") ?? "09:10",
    minKapasitas:
      minKapasitasNum !== undefined &&
      Number.isInteger(minKapasitasNum) &&
      minKapasitasNum > 0
        ? minKapasitasNum
        : undefined,
  };
}
