import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { checkScheduleConflict } from "@/services/conflict-service";
import { requireAdminApi } from "@/lib/dal";

function parseKelas(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((v): v is string => typeof v === "string");
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseJumlahMahasiswa(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};

  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const n = Number(val);
    if (Number.isFinite(n) && n >= 0) {
      result[key.trim().toUpperCase()] = Math.floor(n);
    }
  }
  return result;
}

function asStr(val: unknown): string | undefined {
  return typeof val === "string" && val.trim() !== "" ? val.trim() : undefined;
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;
  try {
    const body = await safeParseJsonBody(request);
    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const result = await checkScheduleConflict({
      tahunAkademikId: asStr(body.tahunAkademikId),
      mataKuliahId: asStr(body.mataKuliahId),
      ruanganId: asStr(body.ruanganId),
      slotJamId: asStr(body.slotJamId),
      customHari: asStr(body.customHari),
      customJamMulai: asStr(body.customJamMulai),
      customJamSelesai: asStr(body.customJamSelesai),
      pjId: asStr(body.pjId),
      pd1Id: asStr(body.pd1Id) ?? null,
      pd2Id: asStr(body.pd2Id) ?? null,
      pd3Id: asStr(body.pd3Id) ?? null,
      kelas: parseKelas(body.kelas),
      jumlahMahasiswa: parseJumlahMahasiswa(body.jumlahMahasiswa),
      excludeJadwalId: asStr(body.excludeJadwalId),
    });

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    return handleApiError(err);
  }
}