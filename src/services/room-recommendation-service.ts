import { prisma } from "@/lib/prisma";
import {
  isTimeOverlap,
  isValidTimeString,
  normalizeTimeString,
  parseTimeToMinutes,
} from "@/lib/time";
import {
  JADWAL_INCLUDE,
  resolveTahunAkademikId,
} from "@/services/schedule-query-service";
import type {
  JadwalWithRelations,
  RoomPriorityTier,
  RoomRecommendation,
} from "@/types";

export interface RoomRecommendationInput {
  tahunAkademikId?: string;
  slotJamId?: string;
  customHari?: string;
  customJamMulai?: string;
  customJamSelesai?: string;
  mataKuliahId?: string;
  totalPeserta?: number;
  pjId?: string;
  pd1Id?: string | null;
  pd2Id?: string | null;
  pd3Id?: string | null;
  excludeJadwalId?: string;
}

export interface RoomRecommendationResult {
  targetPeserta: number;
  preferredJenis: string;
  slotChecked: boolean;
  hasDosenLansia: boolean;
  dosenLansiaNames: string[];
  recommendations: RoomRecommendation[];
}

function inferPreferredRoomJenis(mkNama: string | undefined): string {
  if (!mkNama) return "Ruang Kuliah";
  const lower = mkNama.toLowerCase();
  if (
    lower.includes("praktikum") ||
    lower.includes("prak.") ||
    lower.includes("lab") ||
    lower.includes("bengkel")
  ) {
    return "Laboratorium";
  }
  return "Ruang Kuliah";
}

/**
 * Recommends and prioritizes rooms based on:
 * 1. Availability in the chosen time slot (KF-08 / KF-09)
 * 2. Capacity sufficiency against participant count (KF-08 / KF-11)
 * 3. Elderly lecturer priority: ground floor / accessible rooms (Prioritas Dosen Lansia)
 * 4. Best-fit capacity utilization & room-type suitability (KF-09)
 */
export async function recommendRooms(
  input: RoomRecommendationInput
): Promise<RoomRecommendationResult> {
  const dosenIds = [input.pjId, input.pd1Id, input.pd2Id, input.pd3Id].filter(
    (id): id is string => Boolean(id && id.trim() !== "")
  );

  const hasCustomSlot = Boolean(
    !input.slotJamId &&
      input.customHari &&
      input.customJamMulai &&
      input.customJamSelesai &&
      isValidTimeString(input.customJamMulai) &&
      isValidTimeString(input.customJamSelesai) &&
      parseTimeToMinutes(input.customJamMulai) <
        parseTimeToMinutes(input.customJamSelesai)
  );

  const [tahunAkademikId, rooms, dbSlot, targetMk, teamDosens] =
    await Promise.all([
      resolveTahunAkademikId(input.tahunAkademikId),
      prisma.ruangan.findMany({
        orderBy: [{ lantai: "asc" }, { kapasitas: "asc" }, { kode: "asc" }],
      }),
      input.slotJamId
        ? prisma.slotJam.findUnique({ where: { id: input.slotJamId } })
        : Promise.resolve(null),
      input.mataKuliahId
        ? prisma.mataKuliah.findUnique({ where: { id: input.mataKuliahId } })
        : Promise.resolve(null),
      dosenIds.length > 0
        ? prisma.dosen.findMany({
            where: { id: { in: dosenIds } },
            select: { id: true, nama: true, isLansia: true },
          })
        : Promise.resolve([]),
    ]);

  const targetSlot = dbSlot
    ? dbSlot
    : hasCustomSlot
    ? {
        hari: input.customHari!,
        jamMulai: normalizeTimeString(input.customJamMulai!),
        jamSelesai: normalizeTimeString(input.customJamSelesai!),
      }
    : null;

  const dosenLansiaNames = teamDosens
    .filter((d) => d.isLansia)
    .map((d) => d.nama);
  const hasDosenLansia = dosenLansiaNames.length > 0;

  const targetPeserta =
    typeof input.totalPeserta === "number" && input.totalPeserta > 0
      ? Math.floor(input.totalPeserta)
      : targetMk?.jumlahPeserta ?? 0;

  const preferredJenis = inferPreferredRoomJenis(targetMk?.nama);

  const occupiedByRoom = new Map<string, JadwalWithRelations>();
  if (tahunAkademikId && targetSlot) {
    const sameDaySchedules = (await prisma.jadwal.findMany({
      where: {
        tahunAkademikId,
        slotJam: { hari: targetSlot.hari },
        ...(input.excludeJadwalId
          ? { id: { not: input.excludeJadwalId } }
          : {}),
      },
      include: JADWAL_INCLUDE,
    })) as unknown as JadwalWithRelations[];

    for (const sched of sameDaySchedules) {
      if (
        isTimeOverlap(
          targetSlot.jamMulai,
          targetSlot.jamSelesai,
          sched.slotJam.jamMulai,
          sched.slotJam.jamSelesai
        )
      ) {
        occupiedByRoom.set(sched.ruanganId, sched);
      }
    }
  }

  const scored = rooms.map((room) => {
    const occupier = occupiedByRoom.get(room.id);
    const isAvailable = !occupier;
    const isCapacityEnough =
      targetPeserta <= 0 || room.kapasitas >= targetPeserta;
    const remainingSeats = room.kapasitas - targetPeserta;
    const utilizationPercent =
      targetPeserta > 0 && room.kapasitas > 0
        ? Math.min(100, Math.round((targetPeserta / room.kapasitas) * 100))
        : null;

    let score = 0;
    if (isAvailable && isCapacityEnough) {
      score += 1000;
    } else if (isAvailable) {
      score += 300;
    } else if (isCapacityEnough) {
      score += 150;
    }

    if (room.jenis === preferredJenis) {
      score += 120;
    }

    if (hasDosenLansia) {
      if (room.aksesLansia) {
        score += 450;
      } else {
        score -= 350;
      }
      score += Math.max(0, (4 - Math.min(room.lantai, 4)) * 45);
    }

    if (targetPeserta > 0) {
      if (isCapacityEnough) {
        const wasteRatio = (room.kapasitas - targetPeserta) / room.kapasitas;
        score += Math.round((1 - wasteRatio) * 200);
      } else {
        const deficit = targetPeserta - room.kapasitas;
        score -= Math.min(200, deficit * 3);
      }
    } else {
      score += Math.max(0, 60 - Math.abs(room.kapasitas - 45));
    }

    let reason = "";
    if (!isAvailable && occupier) {
      reason = `Terpakai oleh ${occupier.mataKuliah.kode} (${occupier.slotJam.label})`;
    } else if (!isCapacityEnough) {
      reason = `Kapasitas kurang ${Math.abs(remainingSeats)} kursi (${room.kapasitas} < ${targetPeserta} mhs)`;
    } else if (hasDosenLansia && !room.aksesLansia) {
      reason = `Lantai ${room.lantai} (kurang ideal untuk dosen lansia) • ${
        targetPeserta > 0
          ? `Muat ${targetPeserta}/${room.kapasitas} kursi`
          : `${room.kapasitas} kursi`
      }`;
    } else if (hasDosenLansia && room.aksesLansia) {
      reason = `Ramah dosen lansia (Lt. ${room.lantai}) • ${
        targetPeserta > 0
          ? `Muat ${targetPeserta}/${room.kapasitas} kursi (${utilizationPercent}% terisi)`
          : `${room.kapasitas} kursi`
      }`;
    } else if (targetPeserta > 0) {
      reason = `Muat ${targetPeserta}/${room.kapasitas} kursi (${utilizationPercent}% terisi, sisa ${remainingSeats})`;
    } else {
      reason = `Tersedia • Lt. ${room.lantai} • Kapasitas ${room.kapasitas} kursi`;
    }

    return {
      room,
      score,
      isAvailable,
      isCapacityEnough,
      remainingSeats,
      utilizationPercent,
      reason,
      occupiedBy: occupier
        ? `${occupier.mataKuliah.kode} - ${occupier.mataKuliah.nama}`
        : undefined,
    };
  });

  scored.sort((a, b) => b.score - a.score || a.room.kapasitas - b.room.kapasitas);

  const topAvailableScore =
    scored.find((item) => item.isAvailable && item.isCapacityEnough)?.score ??
    null;

  const recommendations: RoomRecommendation[] = scored.map((item, idx) => {
    let priorityTier: RoomPriorityTier = "TIDAK_MEMENUHI";
    let priorityLabel = "Tidak Memenuhi";

    if (item.isAvailable && item.isCapacityEnough) {
      const isTopTier =
        topAvailableScore !== null && item.score >= topAvailableScore - 90;
      if (isTopTier) {
        priorityTier = "UTAMA";
        priorityLabel = hasDosenLansia && item.room.aksesLansia
          ? "Prioritas Lansia"
          : "Prioritas Utama";
      } else {
        priorityTier = "ALTERNATIF";
        priorityLabel = "Alternatif";
      }
    } else if (!item.isAvailable) {
      priorityLabel = "Terpakai";
    } else {
      priorityLabel = "Kapasitas Kurang";
    }

    return {
      ruangan: {
        id: item.room.id,
        kode: item.room.kode,
        nama: item.room.nama,
        lokasi: item.room.lokasi,
        jenis: item.room.jenis,
        lantai: item.room.lantai,
        aksesLansia: item.room.aksesLansia,
        kapasitas: item.room.kapasitas,
      },
      priorityRank: idx + 1,
      priorityTier,
      priorityLabel,
      score: item.score,
      isAvailable: item.isAvailable,
      isCapacityEnough: item.isCapacityEnough,
      targetPeserta,
      remainingSeats: item.remainingSeats,
      utilizationPercent: item.utilizationPercent,
      reason: item.reason,
      occupiedBy: item.occupiedBy,
    };
  });

  return {
    targetPeserta,
    preferredJenis,
    slotChecked: Boolean(targetSlot),
    hasDosenLansia,
    dosenLansiaNames,
    recommendations,
  };
}
