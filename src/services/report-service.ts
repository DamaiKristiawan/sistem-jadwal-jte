import { getSlotDurationMinutes } from "@/lib/time";
import { listDosen, listRuangan, listSlotJam } from "@/services/master-data-service";
import {
  getActiveTahunAkademik,
  getPublicSchedules,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";

export interface DosenWorkloadRow {
  id: string;
  nama: string;
  nip: string | null;
  status: string;
  isLansia: boolean;
  totalJadwal: number;
  sebagaiPJ: number;
  sebagaiPD: number;
  totalSks: number;
  totalKelas: number;
}

export interface RoomUtilizationRow {
  id: string;
  kode: string;
  nama: string;
  lokasi: string;
  jenis: string;
  lantai: number;
  aksesLansia: boolean;
  kapasitas: number;
  totalJadwal: number;
  totalMenit: number;
  utilizationPercent: number;
  avgOccupancyPercent: number | null;
}

export async function getScheduleAnalyticsReport(tahunAkademikId?: string) {
  const targetTaId = await resolveTahunAkademikId(tahunAkademikId);
  const [activeTA, schedules, dosens, ruangans, slots] = await Promise.all([
    getActiveTahunAkademik(),
    getPublicSchedules({ tahunAkademikId: targetTaId ?? undefined }),
    listDosen(),
    listRuangan(),
    listSlotJam(),
  ]);

  const dosenStats = new Map<string, DosenWorkloadRow>();
  for (const d of dosens) {
    dosenStats.set(d.id, {
      id: d.id,
      nama: d.nama,
      nip: d.nip,
      status: d.status,
      isLansia: d.isLansia,
      totalJadwal: 0,
      sebagaiPJ: 0,
      sebagaiPD: 0,
      totalSks: 0,
      totalKelas: 0,
    });
  }

  const roomSchedulesMap = new Map<string, typeof schedules>();
  for (const r of ruangans) {
    roomSchedulesMap.set(r.id, []);
  }

  for (const s of schedules) {
    const rList = roomSchedulesMap.get(s.ruanganId);
    if (rList) rList.push(s);

    const team = [
      { id: s.pjId, isPj: true },
      s.pd1Id ? { id: s.pd1Id, isPj: false } : null,
      s.pd2Id ? { id: s.pd2Id, isPj: false } : null,
      s.pd3Id ? { id: s.pd3Id, isPj: false } : null,
    ].filter((t): t is { id: string; isPj: boolean } => Boolean(t));

    for (const member of team) {
      const row = dosenStats.get(member.id);
      if (!row) continue;
      row.totalJadwal += 1;
      if (member.isPj) row.sebagaiPJ += 1;
      else row.sebagaiPD += 1;
      row.totalSks += s.mataKuliah.sks;
      row.totalKelas += Math.max(1, s.kelas.length);
    }
  }

  const dosenRows = Array.from(dosenStats.values()).sort(
    (a, b) => b.totalSks - a.totalSks || b.totalJadwal - a.totalJadwal || a.nama.localeCompare(b.nama)
  );

  // Gunakan jumlah slot mingguan unik (atau minimal 30 slot standar) sebagai acuan okupansi mingguan
  const totalWeeklySlots = Math.max(1, slots.length);

  const roomRows: RoomUtilizationRow[] = ruangans
    .map((r) => {
      const used = roomSchedulesMap.get(r.id) ?? [];
      const totalMenit = used.reduce(
        (sum, item) =>
          sum + getSlotDurationMinutes(item.slotJam.jamMulai, item.slotJam.jamSelesai),
        0
      );
      const utilizationPercent = Math.min(
        100,
        Math.round((used.length / totalWeeklySlots) * 100)
      );

      const occupancySamples = used
        .map((item) => {
          const fromKelas = item.kelas.reduce((sum, k) => sum + k.jumlahMahasiswa, 0);
          const mhs = fromKelas > 0 ? fromKelas : item.mataKuliah.jumlahPeserta;
          return mhs > 0 && r.kapasitas > 0
            ? Math.min(100, Math.round((mhs / r.kapasitas) * 100))
            : null;
        })
        .filter((v): v is number => v !== null);

      const avgOccupancyPercent =
        occupancySamples.length > 0
          ? Math.round(
              occupancySamples.reduce((a, b) => a + b, 0) /
                occupancySamples.length
            )
          : null;

      return {
        id: r.id,
        kode: r.kode,
        nama: r.nama,
        lokasi: r.lokasi,
        jenis: r.jenis,
        lantai: r.lantai,
        aksesLansia: r.aksesLansia,
        kapasitas: r.kapasitas,
        totalJadwal: used.length,
        totalMenit,
        utilizationPercent,
        avgOccupancyPercent,
      };
    })
    .sort((a, b) => b.totalJadwal - a.totalJadwal || a.kode.localeCompare(b.kode));

  return {
    activeTA,
    totalJadwal: schedules.length,
    totalWeeklySlots,
    dosenRows,
    roomRows,
  };
}
