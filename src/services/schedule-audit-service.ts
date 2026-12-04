import { getProdiGroup } from "@/lib/prodi";
import {
  getRecommendedDurationMinutes,
  getSlotDurationMinutes,
  isTimeOverlap,
} from "@/lib/time";
import { getPublicSchedules } from "@/services/schedule-query-service";
import type { JadwalWithRelations, ScheduleAuditIssue } from "@/types";

function getTotalMahasiswa(jadwal: JadwalWithRelations): number {
  const fromKelas = jadwal.kelas.reduce((sum, k) => sum + k.jumlahMahasiswa, 0);
  return fromKelas > 0 ? fromKelas : jadwal.mataKuliah.jumlahPeserta;
}

function getDosenIds(jadwal: JadwalWithRelations): string[] {
  return [jadwal.pjId, jadwal.pd1Id, jadwal.pd2Id, jadwal.pd3Id].filter(
    (id): id is string => Boolean(id)
  );
}

/**
 * Audits active schedules for capacity mismatches, SKS duration shortages,
 * and overlapping conflicts so admins/Kajur can adjust schedules proactively (KF-12).
 */
export async function getScheduleAuditIssues(
  tahunAkademikId?: string
): Promise<ScheduleAuditIssue[]> {
  const schedules = await getPublicSchedules({ tahunAkademikId });
  const issues: ScheduleAuditIssue[] = [];

  for (let i = 0; i < schedules.length; i++) {
    const item = schedules[i];
    const mkLabel = `${item.mataKuliah.kode} - ${item.mataKuliah.nama}`;
    const slotLabel = `${item.slotJam.hari}, ${item.slotJam.label}`;

    // 1. Capacity check
    const totalMhs = getTotalMahasiswa(item);
    if (totalMhs > 0 && totalMhs > item.ruangan.kapasitas) {
      const kurang = totalMhs - item.ruangan.kapasitas;
      issues.push({
        jadwalId: item.id,
        type: "CAPACITY_EXCEEDED",
        severity: "high",
        title: "Kapasitas Ruangan Kurang",
        description: `${totalMhs} mahasiswa melebihi kapasitas ${item.ruangan.kode} (${item.ruangan.kapasitas} kursi, kurang ${kurang} kursi).`,
        mataKuliah: mkLabel,
        slotLabel,
        ruanganKode: item.ruangan.kode,
      });
    }

    // 2. Elderly lecturer room accessibility check
    const lansiaDosens = [item.pj, item.pd1, item.pd2, item.pd3].filter(
      (d): d is NonNullable<typeof d> => Boolean(d && d.isLansia)
    );
    if (lansiaDosens.length > 0 && !item.ruangan.aksesLansia) {
      issues.push({
        jadwalId: item.id,
        type: "ELDERLY_ACCESS_MISMATCH",
        severity: "medium",
        title: "Prioritas Akses Dosen Lansia",
        description: `Dosen prioritas lansia (${lansiaDosens
          .map((d) => d.nama)
          .join(", ")}) dijadwalkan di ${item.ruangan.kode} (Lt. ${
          item.ruangan.lantai
        }). Disarankan pindah ke ruang lantai dasar / ramah akses.`,
        mataKuliah: mkLabel,
        slotLabel,
        ruanganKode: item.ruangan.kode,
      });
    }

    // 3. SKS vs slot duration check
    const requiredMinutes = getRecommendedDurationMinutes(item.mataKuliah.sks);
    const slotMinutes = getSlotDurationMinutes(
      item.slotJam.jamMulai,
      item.slotJam.jamSelesai
    );
    if (slotMinutes < requiredMinutes) {
      issues.push({
        jadwalId: item.id,
        type: "DURATION_MISMATCH",
        severity: "medium",
        title: "Durasi Slot Jam Lebih Singkat dari SKS",
        description: `${item.mataKuliah.sks} SKS idealnya ${requiredMinutes} menit, sedangkan slot ${item.slotJam.label} hanya ${slotMinutes} menit.`,
        mataKuliah: mkLabel,
        slotLabel,
        ruanganKode: item.ruangan.kode,
      });
    }

    // 3. Pairwise overlap conflict check
    for (let j = i + 1; j < schedules.length; j++) {
      const other = schedules[j];
      if (item.slotJam.hari !== other.slotJam.hari) continue;
      if (
        !isTimeOverlap(
          item.slotJam.jamMulai,
          item.slotJam.jamSelesai,
          other.slotJam.jamMulai,
          other.slotJam.jamSelesai
        )
      ) {
        continue;
      }

      const reasons: string[] = [];
      if (item.ruanganId === other.ruanganId) {
        reasons.push(`ruang ${item.ruangan.kode}`);
      }
      const itemDosen = new Set(getDosenIds(item));
      if (getDosenIds(other).some((d) => itemDosen.has(d))) {
        reasons.push("tim dosen");
      }
      if (
        item.mataKuliah.semester === other.mataKuliah.semester &&
        getProdiGroup(item.mataKuliah.sifatProdi, item.mataKuliah.kode) ===
          getProdiGroup(other.mataKuliah.sifatProdi, other.mataKuliah.kode)
      ) {
        const otherKelas = new Set(other.kelas.map((k) => k.kelas.toUpperCase()));
        if (item.kelas.some((k) => otherKelas.has(k.kelas.toUpperCase()))) {
          reasons.push("kelas/semester");
        }
      }

      if (reasons.length > 0) {
        issues.push({
          jadwalId: item.id,
          type: "CONFLICT",
          severity: "high",
          title: "Bentrok Jadwal Terdeteksi",
          description: `Bentrok ${reasons.join(" & ")} dengan ${other.mataKuliah.kode} (${other.slotJam.label}, ${other.ruangan.kode}).`,
          mataKuliah: mkLabel,
          slotLabel,
          ruanganKode: item.ruangan.kode,
        });
      }
    }
  }

  return issues.sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === "high" ? -1 : 1
  );
}
