import * as XLSX from "xlsx";
import {
  expandSchedulesToOfficialRows,
  OFFICIAL_EXPORT_HEADERS,
} from "@/services/schedule-export-helper";
import { getPublicSchedules } from "@/services/schedule-query-service";
import type { JadwalFilterParams } from "@/types";

/**
 * Generates an Excel workbook (.xlsx) buffer aligned with the official 12-column JTE format.
 */
export async function generateScheduleExcelBuffer(
  filters: JadwalFilterParams = {}
): Promise<Buffer> {
  const schedules = await getPublicSchedules(filters);
  const rows = expandSchedulesToOfficialRows(schedules, filters);

  const sheetData: Array<Array<string | number>> = [
    [...OFFICIAL_EXPORT_HEADERS],
    ...(rows.length > 0
      ? rows.map((row) => [
          row.hari,
          row.jam,
          row.kode,
          row.mataKuliah,
          row.sks,
          row.pj,
          row.pd1,
          row.pd2,
          row.pd3,
          row.ruang,
          row.smt,
          row.wp,
        ])
      : [["Tidak ada data jadwal yang sesuai dengan filter."]]),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  worksheet["!cols"] = [
    { wch: 10 }, // HARI
    { wch: 14 }, // JAM
    { wch: 12 }, // KODE
    { wch: 36 }, // MATA KULIAH
    { wch: 6 },  // SKS
    { wch: 28 }, // PJ
    { wch: 26 }, // PD1
    { wch: 26 }, // PD2
    { wch: 24 }, // PD3
    { wch: 16 }, // RUANG
    { wch: 6 },  // SMT
    { wch: 16 }, // W/P
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Jadwal JTE");

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
