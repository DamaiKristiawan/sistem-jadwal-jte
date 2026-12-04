import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { recommendRooms } from "@/services/room-recommendation-service";

function asStr(val: unknown): string | undefined {
  return typeof val === "string" && val.trim() !== "" ? val.trim() : undefined;
}

function asPositiveInt(val: unknown): number | undefined {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : undefined;
}

export async function POST(request: Request) {
  try {
    const body = await safeParseJsonBody(request);
    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const result = await recommendRooms({
      tahunAkademikId: asStr(body.tahunAkademikId),
      slotJamId: asStr(body.slotJamId),
      customHari: asStr(body.customHari),
      customJamMulai: asStr(body.customJamMulai),
      customJamSelesai: asStr(body.customJamSelesai),
      mataKuliahId: asStr(body.mataKuliahId),
      totalPeserta: asPositiveInt(body.totalPeserta),
      pjId: asStr(body.pjId),
      pd1Id: asStr(body.pd1Id) ?? null,
      pd2Id: asStr(body.pd2Id) ?? null,
      pd3Id: asStr(body.pd3Id) ?? null,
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
