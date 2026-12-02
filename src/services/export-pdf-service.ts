import { jsPDF } from "jspdf";
import autoTable, { type RowInput } from "jspdf-autotable";
import {
  describeActiveFilters,
  expandSchedulesToOfficialRows,
  formatPrintTimestamp,
  OFFICIAL_EXPORT_HEADERS,
} from "@/services/schedule-export-helper";
import {
  getActiveTahunAkademik,
  getPublicSchedules,
} from "@/services/schedule-query-service";
import type { JadwalFilterParams } from "@/types";

const MARGIN_LEFT = 12;
const MARGIN_RIGHT = 12;
const MARGIN_TOP = 14;
const MARGIN_BOTTOM = 14;

/**
 * Generates an official A4 Landscape PDF buffer matching the 12-column JTE schedule standard.
 */
export async function generateSchedulePdfBuffer(
  filters: JadwalFilterParams = {}
): Promise<Buffer> {
  const [schedules, activeTA, filterSummary] = await Promise.all([
    getPublicSchedules(filters),
    getActiveTahunAkademik(),
    describeActiveFilters(filters),
  ]);

  const rows = expandSchedulesToOfficialRows(schedules, filters);
  const printTime = formatPrintTimestamp();

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm
  const centerX = pageWidth / 2;
  const rightX = pageWidth - MARGIN_RIGHT;

  // Kop / Header Dokumen Resmi
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.setTextColor(30, 58, 138); // #1E3A8A
  doc.text("JADWAL KULIAH JURUSAN TEKNIK ELEKTRO", centerX, 14, {
    align: "center",
  });

  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85); // #334155
  doc.text("FAKULTAS TEKNIK — UNIVERSITAS LAMPUNG", centerX, 19.5, {
    align: "center",
  });

  // Metadata Semester, Filter Aktif, & Tanggal Cetak
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const semesterText = `Tahun Akademik: ${activeTA?.nama ?? "-"}`;
  doc.text(semesterText, MARGIN_LEFT, 25.5);
  doc.text(`Dicetak: ${printTime} WIB`, rightX, 25.5, { align: "right" });

  let dividerY = 27.5;
  if (filterSummary) {
    doc.setFontSize(8);
    doc.setTextColor(30, 58, 138);
    const wrappedFilter = doc.splitTextToSize(
      `Filter Aktif: ${filterSummary}`,
      pageWidth - MARGIN_LEFT - MARGIN_RIGHT
    );
    doc.text(wrappedFilter, MARGIN_LEFT, 29.8);
    dividerY = 29.8 + (wrappedFilter.length - 1) * 3.8 + 2;
  }

  // Double border pembatas berwarna biru tua (#1E3A8A)
  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(0.75);
  doc.line(MARGIN_LEFT, dividerY, rightX, dividerY);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_LEFT, dividerY + 1.1, rightX, dividerY + 1.1);

  const body: RowInput[] =
    rows.length > 0
      ? rows.map((row) => [
          row.hari,
          row.jam,
          row.kode,
          row.mataKuliah,
          String(row.sks),
          row.pj,
          row.pd1,
          row.pd2,
          row.pd3,
          row.ruang,
          String(row.smt),
          row.wp,
        ])
      : [
          [
            {
              content: "Tidak ada data jadwal yang sesuai dengan filter.",
              colSpan: 12,
              styles: {
                halign: "center",
                textColor: [100, 116, 139],
              },
            },
          ],
        ];

  autoTable(doc, {
    startY: dividerY + 4,
    margin: {
      top: MARGIN_TOP,
      right: MARGIN_RIGHT,
      bottom: MARGIN_BOTTOM,
      left: MARGIN_LEFT,
    },
    theme: "grid",
    showHead: "everyPage",
    tableLineColor: [203, 213, 225], // #CBD5E1
    tableLineWidth: 0.2,
    head: [[...OFFICIAL_EXPORT_HEADERS]],
    body,
    styles: {
      font: "helvetica",
      fontSize: 7.5,
      cellPadding: 2.5,
      valign: "middle",
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [30, 58, 138], // #1E3A8A
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      valign: "middle",
      fontSize: 7.8,
      cellPadding: 2.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // #F8FAFC
    },
    // Total lebar kolom: 16+21+20+46+10+32+30+28+26+18+10+16 = 273mm (A4 Landscape 297 - 24mm)
    columnStyles: {
      0: { cellWidth: 16, halign: "left", fontStyle: "bold" },
      1: { cellWidth: 21, halign: "center" },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 46, halign: "left" },
      4: { cellWidth: 10, halign: "center" },
      5: { cellWidth: 32, halign: "left" },
      6: { cellWidth: 30, halign: "left" },
      7: { cellWidth: 28, halign: "left" },
      8: { cellWidth: 26, halign: "left" },
      9: { cellWidth: 18, halign: "center" },
      10: { cellWidth: 10, halign: "center" },
      11: { cellWidth: 16, halign: "center" },
    },
  });

  // Footer otomatis di seluruh halaman
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Dicetak melalui Sistem Jadwal Kelas JTE",
      MARGIN_LEFT,
      pageHeight - 7
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, rightX, pageHeight - 7, {
      align: "right",
    });
  }

  const arrayBuffer = doc.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
